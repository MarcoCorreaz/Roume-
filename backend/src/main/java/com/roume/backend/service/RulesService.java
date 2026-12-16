package com.roume.backend.service;

import com.roume.backend.domain.AuditEntity;
import com.roume.backend.domain.AuditLogEntry;
import com.roume.backend.domain.SystemConfig;
import com.roume.backend.dto.UpdateSystemConfigRequest;
import com.roume.backend.repository.WorkspaceRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Locale;

@Service
public class RulesService {

    private final WorkspaceRepository repository;

    public RulesService(WorkspaceRepository repository) {
        this.repository = repository;
    }

    public SystemConfig getConfig(String workspaceId, String actor) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        return repository.getSystemConfig(workspaceId);
    }

    public SystemConfig updateConfig(String workspaceId, String actor, UpdateSystemConfigRequest req) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        SystemConfig current = repository.getSystemConfig(workspaceId);
        String now = Instant.now().toString();

        if (req.limiteAprovacao() != null) {
            current.setLimiteAprovacao(req.limiteAprovacao());
        }
        if (req.bloquearEstrutural() != null) {
            current.setBloquearEstrutural(req.bloquearEstrutural());
        }
        if (req.bloquearCondominio() != null) {
            current.setBloquearCondominio(req.bloquearCondominio());
        }
        if (req.slaCriticaHoras() != null) {
            current.setSlaCriticaHoras(req.slaCriticaHoras());
        }
        if (req.slaAltaHoras() != null) {
            current.setSlaAltaHoras(req.slaAltaHoras());
        }
        if (req.slaMediaHoras() != null) {
            current.setSlaMediaHoras(req.slaMediaHoras());
        }
        current.setUpdatedAt(now);
        current.setUpdatedBy(actor);

        SystemConfig saved = repository.saveSystemConfig(workspaceId, current);
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                "ALTERACAO_REGRAS",
                AuditEntity.REGRA,
                "system",
                String.format(Locale.US,
                        "Regra atualizada: limite pré-aprovado R$ %.2f, bloqueio estrutural=%s, bloqueio condomínio=%s.",
                        saved.getLimiteAprovacao(),
                        saved.isBloquearEstrutural() ? "ativo" : "inativo",
                        saved.isBloquearCondominio() ? "ativo" : "inativo"),
                actor,
                now
        ));
        return saved;
    }

    public SystemConfig resetDemo(String workspaceId, String actor) {
        repository.resetWorkspace(workspaceId, actor);
        return repository.getSystemConfig(workspaceId);
    }
}
