package com.roume.backend.service;

import com.roume.backend.domain.*;
import com.roume.backend.dto.*;
import com.roume.backend.exception.ResourceNotFoundException;
import com.roume.backend.repository.WorkspaceRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.Year;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class TicketService {

    private final WorkspaceRepository repository;
    private final TriageEngineService triageEngine;

    public TicketService(WorkspaceRepository repository, TriageEngineService triageEngine) {
        this.repository = repository;
        this.triageEngine = triageEngine;
    }

    public List<Ticket> list(
            String workspaceId,
            String actor,
            TicketStatus status,
            ResponsibilityParty responsabilidade,
            UrgencyLevel urgencia,
            String search
    ) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        return repository.findAllTickets(workspaceId).stream()
                .filter(t -> status == null || t.getStatus() == status)
                .filter(t -> responsabilidade == null || t.getResponsabilidade() == responsabilidade)
                .filter(t -> urgencia == null || t.getUrgencia() == urgencia)
                .filter(t -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.toLowerCase(Locale.ROOT);
                    String hay = (t.getCodigo() + " " + t.getImovelId() + " " + t.getImovelNome() + " "
                            + t.getMoradorNome() + " " + t.getCategoria() + " " + t.getDescricaoProblema())
                            .toLowerCase(Locale.ROOT);
                    return hay.contains(q);
                })
                .toList();
    }

    public Ticket getById(String workspaceId, String actor, String id) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        return repository.findTicketById(workspaceId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Chamado não encontrado: " + id));
    }

    public Ticket create(String workspaceId, String actor, CreateTicketRequest req) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        SystemConfig config = repository.getSystemConfig(workspaceId);

        TriageResultDto triage = triageEngine.analyze(
                req.descricaoProblema(),
                req.categoria(),
                req.urgencia(),
                req.urlFoto() != null && !req.urlFoto().isBlank(),
                config
        );

        String now = Instant.now().toString();
        String code = generateTicketCode();
        String imovelId = req.imovelId().trim().toUpperCase(Locale.ROOT);
        String imovelNome = (req.imovelNome() != null && !req.imovelNome().isBlank())
                ? req.imovelNome().trim()
                : resolvePropertyTitle(workspaceId, imovelId);

        Ticket t = new Ticket();
        t.setCodigo(code);
        t.setImovelId(imovelId);
        t.setImovelNome(imovelNome);
        t.setMoradorNome(req.moradorNome().trim());
        t.setMoradorEmail(req.moradorEmail() != null ? req.moradorEmail().trim() : "");
        t.setCategoria(triage.categoria());
        t.setUrgencia(triage.urgencia());
        t.setResponsabilidade(triage.responsabilidade());
        t.setDescricaoProblema(req.descricaoProblema().trim());
        t.setParecerIa(triage.parecerIa());
        t.setOrcamentoIa(triage.orcamentoIa());
        t.setLimiteNoMomento(config.getLimiteAprovacao());
        t.setUrlFoto(req.urlFoto() != null && !req.urlFoto().isBlank() ? req.urlFoto().trim() : null);
        t.setStatus(triage.status());
        t.setPrestadorSugerido(triage.prestadorSugerido());
        t.setCustoFinal(null);
        t.setObservacoes(new ArrayList<>(List.of(new TicketNote(
                "n-" + System.currentTimeMillis(),
                "Motor de Triagem Roume",
                triage.ruleReason(),
                "SISTEMA",
                now
        ))));
        t.setCreatedAt(now);
        t.setUpdatedAt(now);

        Ticket saved = repository.saveTicket(workspaceId, t);

        String action = triage.status() == TicketStatus.APROVADO_SISTEMA
                ? "NOVO_CHAMADO_AUTO_APROVADO"
                : "NOVO_CHAMADO_PENDENTE";
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                action,
                AuditEntity.CHAMADO,
                saved.getCodigo(),
                String.format(Locale.US,
                        "Chamado %s (%s) aberto via API Java com orçamento estimado de R$ %.2f — status %s.",
                        saved.getCodigo(), saved.getImovelId(), saved.getOrcamentoIa(), saved.getStatus()),
                actor,
                now
        ));

        return saved;
    }

    public Ticket ingestFromN8nWebhook(String defaultWorkspaceId, N8nWebhookTicketRequest req) {
        String ws = (req.workspaceId() != null && !req.workspaceId().isBlank())
                ? req.workspaceId().trim()
                : defaultWorkspaceId;
        String actor = "Integração n8n Webhook";
        repository.ensureWorkspaceSeeded(ws, actor);
        SystemConfig config = repository.getSystemConfig(ws);

        TriageResultDto autoTriage = triageEngine.analyze(
                req.descricaoProblema(),
                req.categoria(),
                req.urgencia(),
                req.urlFoto() != null && !req.urlFoto().isBlank(),
                config
        );

        double orcamento = req.orcamentoIa() != null ? req.orcamentoIa() : autoTriage.orcamentoIa();
        ResponsibilityParty resp = req.responsabilidade() != null ? req.responsabilidade() : autoTriage.responsabilidade();
        UrgencyLevel urg = req.urgencia() != null ? req.urgencia() : autoTriage.urgencia();
        String cat = (req.categoria() != null && !req.categoria().isBlank()) ? req.categoria() : autoTriage.categoria();

        TicketStatus status = req.status();
        if (status == null) {
            if (config.isBloquearCondominio() && resp == ResponsibilityParty.CONDOMINIO) {
                status = TicketStatus.AGUARDANDO_APROVACAO;
            } else if (config.isBloquearEstrutural() && ("Estrutural".equalsIgnoreCase(cat) || urg == UrgencyLevel.CRITICA)) {
                status = TicketStatus.AGUARDANDO_APROVACAO;
            } else {
                status = orcamento <= config.getLimiteAprovacao()
                        ? TicketStatus.APROVADO_SISTEMA
                        : TicketStatus.AGUARDANDO_APROVACAO;
            }
        }

        String now = Instant.now().toString();
        String code = generateTicketCode();
        String imovelId = req.imovelId().trim().toUpperCase(Locale.ROOT);

        Ticket t = new Ticket();
        t.setCodigo(code);
        t.setImovelId(imovelId);
        t.setImovelNome(req.imovelNome() != null && !req.imovelNome().isBlank()
                ? req.imovelNome().trim()
                : resolvePropertyTitle(ws, imovelId));
        t.setMoradorNome(req.moradorNome() != null && !req.moradorNome().isBlank()
                ? req.moradorNome().trim()
                : "Morador (Canal Externo)");
        t.setMoradorEmail(req.moradorEmail() != null ? req.moradorEmail().trim() : "");
        t.setCategoria(cat);
        t.setUrgencia(urg);
        t.setResponsabilidade(resp);
        t.setDescricaoProblema(req.descricaoProblema().trim());
        t.setParecerIa(req.parecerIa() != null && !req.parecerIa().isBlank()
                ? req.parecerIa().trim()
                : autoTriage.parecerIa());
        t.setOrcamentoIa(orcamento);
        t.setLimiteNoMomento(config.getLimiteAprovacao());
        t.setUrlFoto(req.urlFoto() != null && !req.urlFoto().isBlank() ? req.urlFoto().trim() : null);
        t.setStatus(status);
        t.setPrestadorSugerido(req.prestadorSugerido() != null && !req.prestadorSugerido().isBlank()
                ? req.prestadorSugerido().trim()
                : autoTriage.prestadorSugerido());
        t.setObservacoes(new ArrayList<>(List.of(new TicketNote(
                "n-" + System.currentTimeMillis(),
                actor,
                "Recebido via webhook externo e processado com limite vigente de R$ " + String.format(Locale.US, "%.2f", config.getLimiteAprovacao()) + ".",
                "SISTEMA",
                now
        ))));
        t.setCreatedAt(now);
        t.setUpdatedAt(now);

        Ticket saved = repository.saveTicket(ws, t);
        repository.appendAuditLog(ws, new AuditLogEntry(
                null,
                "WEBHOOK_N8N_INGESTAO",
                AuditEntity.CHAMADO,
                saved.getCodigo(),
                String.format(Locale.US, "Chamado %s ingerido via webhook n8n (%s) com status %s.",
                        saved.getCodigo(), saved.getImovelId(), saved.getStatus()),
                actor,
                now
        ));

        return saved;
    }

    public Ticket updateStatus(String workspaceId, String actor, String id, UpdateTicketStatusRequest req) {
        Ticket ticket = getById(workspaceId, actor, id);
        TicketStatus previous = ticket.getStatus();
        String now = Instant.now().toString();

        String noteText = (req.observacao() != null && !req.observacao().isBlank())
                ? req.observacao().trim()
                : defaultStatusNote(req.status(), actor);

        List<TicketNote> notes = new ArrayList<>(ticket.getObservacoes());
        notes.add(new TicketNote("n-" + System.currentTimeMillis(), actor, noteText, "OPERADOR", now));
        if (notes.size() > 50) {
            notes = notes.subList(notes.size() - 50, notes.size());
        }

        ticket.setStatus(req.status());
        if (req.custoFinal() != null) {
            ticket.setCustoFinal(req.custoFinal());
        }
        ticket.setObservacoes(notes);
        ticket.setUpdatedAt(now);

        Ticket updated = repository.saveTicket(workspaceId, ticket);
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                "STATUS_" + req.status().name(),
                AuditEntity.CHAMADO,
                updated.getCodigo(),
                String.format("Chamado %s alterado de %s para %s.", updated.getCodigo(), previous, req.status()),
                actor,
                now
        ));
        return updated;
    }

    public Ticket addNote(String workspaceId, String actor, String id, AddTicketNoteRequest req) {
        Ticket ticket = getById(workspaceId, actor, id);
        String now = Instant.now().toString();

        List<TicketNote> notes = new ArrayList<>(ticket.getObservacoes());
        notes.add(new TicketNote("n-" + System.currentTimeMillis(), actor, req.texto().trim(), "OPERADOR", now));
        if (notes.size() > 50) {
            notes = notes.subList(notes.size() - 50, notes.size());
        }
        ticket.setObservacoes(notes);
        ticket.setUpdatedAt(now);

        Ticket updated = repository.saveTicket(workspaceId, ticket);
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                "NOTA_CHAMADO",
                AuditEntity.CHAMADO,
                updated.getCodigo(),
                "Nova anotação operacional adicionada ao chamado " + updated.getCodigo() + ".",
                actor,
                now
        ));
        return updated;
    }

    public void delete(String workspaceId, String actor, String id) {
        Ticket ticket = getById(workspaceId, actor, id);
        boolean removed = repository.deleteTicket(workspaceId, id);
        if (!removed) {
            throw new ResourceNotFoundException("Chamado não encontrado: " + id);
        }
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                "EXCLUSAO_CHAMADO",
                AuditEntity.CHAMADO,
                ticket.getCodigo(),
                "Chamado " + ticket.getCodigo() + " removido da fila operacional.",
                actor,
                Instant.now().toString()
        ));
    }

    private String resolvePropertyTitle(String workspaceId, String imovelId) {
        return repository.findAllProperties(workspaceId).stream()
                .filter(p -> imovelId.equalsIgnoreCase(p.getCodigo()))
                .map(PropertyUnit::getTitulo)
                .findFirst()
                .orElse("Imóvel " + imovelId);
    }

    private String generateTicketCode() {
        int suffix = ThreadLocalRandom.current().nextInt(100, 999);
        return "CHM-" + Year.now().getValue() + "-" + suffix;
    }

    private String defaultStatusNote(TicketStatus status, String actor) {
        return switch (status) {
            case APROVADO_AGENCIA -> "Chamado aprovado manualmente pela operação (" + actor + ").";
            case REVISAO_MANUAL -> "Encaminhado para revisão técnica/orçamentária adicional (" + actor + ").";
            case CONCLUIDO -> "Manutenção concluída e encerrada pela equipe (" + actor + ").";
            case AGUARDANDO_APROVACAO -> "Retornado para fila de aprovação (" + actor + ").";
            case APROVADO_SISTEMA -> "Reclassificado para despacho automático (" + actor + ").";
        };
    }
}
