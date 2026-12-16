package com.roume.backend.repository;

import com.google.cloud.firestore.*;
import com.roume.backend.config.FirebaseContext;
import com.roume.backend.domain.*;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ExecutionException;

@Component
public class FirestoreWorkspaceRepository implements WorkspaceRepository {

    private final FirebaseContext firebaseContext;

    public FirestoreWorkspaceRepository(FirebaseContext firebaseContext) {
        this.firebaseContext = firebaseContext;
    }

    private Firestore db() {
        return firebaseContext.getFirestore();
    }

    private DocumentReference wsDoc(String workspaceId) {
        return db().collection("workspaces").document(workspaceId);
    }

    private DocumentReference configDoc(String workspaceId) {
        return wsDoc(workspaceId).collection("config").document("system");
    }

    private CollectionReference ticketsCol(String workspaceId) {
        return wsDoc(workspaceId).collection("chamados");
    }

    private CollectionReference propertiesCol(String workspaceId) {
        return wsDoc(workspaceId).collection("imoveis");
    }

    private CollectionReference auditCol(String workspaceId) {
        return wsDoc(workspaceId).collection("auditoria");
    }

    @Override
    public void ensureWorkspaceSeeded(String workspaceId, String actor) {
        try {
            DocumentSnapshot snap = wsDoc(workspaceId).get().get();
            if (snap.exists()) {
                return;
            }
            String now = Instant.now().toString();
            WriteBatch batch = db().batch();

            batch.set(wsDoc(workspaceId), Map.of(
                    "agencyName", "Roume Operações Imobiliárias",
                    "ownerEmail", actor != null ? actor : "operador@roume.com.br",
                    "seeded", true,
                    "createdAt", now,
                    "updatedAt", now
            ));

            batch.set(configDoc(workspaceId), toConfigMap(SeedDataFactory.initialConfig(actor)));

            for (PropertyUnit p : SeedDataFactory.initialProperties()) {
                batch.set(propertiesCol(workspaceId).document(p.getCodigo()), toPropertyMap(p));
            }
            for (Ticket t : SeedDataFactory.initialTickets()) {
                batch.set(ticketsCol(workspaceId).document(t.getCodigo()), toTicketMap(t));
            }
            for (AuditLogEntry log : SeedDataFactory.initialAuditLogs()) {
                batch.set(auditCol(workspaceId).document(log.getId()), toAuditMap(log));
            }

            batch.commit().get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Operação interrompida ao inicializar workspace no Firestore.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao inicializar workspace no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public void resetWorkspace(String workspaceId, String actor) {
        try {
            WriteBatch batch = db().batch();
            for (DocumentSnapshot d : ticketsCol(workspaceId).get().get().getDocuments()) {
                batch.delete(d.getReference());
            }
            for (DocumentSnapshot d : propertiesCol(workspaceId).get().get().getDocuments()) {
                batch.delete(d.getReference());
            }

            SystemConfig cfg = SeedDataFactory.initialConfig(actor);
            String now = Instant.now().toString();
            cfg.setUpdatedAt(now);
            batch.set(configDoc(workspaceId), toConfigMap(cfg));

            for (PropertyUnit p : SeedDataFactory.initialProperties()) {
                batch.set(propertiesCol(workspaceId).document(p.getCodigo()), toPropertyMap(p));
            }
            for (Ticket t : SeedDataFactory.initialTickets()) {
                batch.set(ticketsCol(workspaceId).document(t.getCodigo()), toTicketMap(t));
            }

            AuditLogEntry resetLog = new AuditLogEntry(
                    null, "RESET_DEMONSTRACAO", AuditEntity.SISTEMA, "workspace",
                    "Base de demonstração restaurada para o estado inicial padrão.",
                    actor, now
            );
            batch.set(auditCol(workspaceId).document(), toAuditMap(resetLog));
            batch.commit().get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Operação interrompida ao restaurar workspace.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao restaurar workspace no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public SystemConfig getSystemConfig(String workspaceId) {
        try {
            DocumentSnapshot snap = configDoc(workspaceId).get().get();
            if (!snap.exists()) {
                return SeedDataFactory.initialConfig("Sistema Roume");
            }
            return fromConfigDoc(snap);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao buscar configurações.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao buscar configurações no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public SystemConfig saveSystemConfig(String workspaceId, SystemConfig config) {
        try {
            configDoc(workspaceId).set(toConfigMap(config)).get();
            return config;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao salvar configurações.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao salvar configurações no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Ticket> findAllTickets(String workspaceId) {
        try {
            QuerySnapshot snap = ticketsCol(workspaceId)
                    .orderBy("created_at", Query.Direction.DESCENDING)
                    .get().get();
            List<Ticket> result = new ArrayList<>();
            for (DocumentSnapshot d : snap.getDocuments()) {
                result.add(fromTicketDoc(d));
            }
            return result;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao listar chamados.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao listar chamados no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public Optional<Ticket> findTicketById(String workspaceId, String id) {
        try {
            DocumentSnapshot snap = ticketsCol(workspaceId).document(id).get().get();
            if (!snap.exists()) {
                return Optional.empty();
            }
            return Optional.of(fromTicketDoc(snap));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao buscar chamado.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao buscar chamado no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public Ticket saveTicket(String workspaceId, Ticket ticket) {
        try {
            DocumentReference ref = (ticket.getId() != null && !ticket.getId().isBlank())
                    ? ticketsCol(workspaceId).document(ticket.getId())
                    : ticketsCol(workspaceId).document();
            ticket.setId(ref.getId());
            ref.set(toTicketMap(ticket)).get();
            return ticket;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao salvar chamado.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao salvar chamado no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean deleteTicket(String workspaceId, String id) {
        try {
            DocumentReference ref = ticketsCol(workspaceId).document(id);
            if (!ref.get().get().exists()) {
                return false;
            }
            ref.delete().get();
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao excluir chamado.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao excluir chamado no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public List<PropertyUnit> findAllProperties(String workspaceId) {
        try {
            QuerySnapshot snap = propertiesCol(workspaceId)
                    .orderBy("created_at", Query.Direction.DESCENDING)
                    .get().get();
            List<PropertyUnit> result = new ArrayList<>();
            for (DocumentSnapshot d : snap.getDocuments()) {
                result.add(fromPropertyDoc(d));
            }
            return result;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao listar imóveis.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao listar imóveis no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public Optional<PropertyUnit> findPropertyById(String workspaceId, String id) {
        try {
            DocumentSnapshot snap = propertiesCol(workspaceId).document(id).get().get();
            return snap.exists() ? Optional.of(fromPropertyDoc(snap)) : Optional.empty();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao buscar imóvel.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao buscar imóvel no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public PropertyUnit saveProperty(String workspaceId, PropertyUnit property) {
        try {
            DocumentReference ref = (property.getId() != null && !property.getId().isBlank())
                    ? propertiesCol(workspaceId).document(property.getId())
                    : propertiesCol(workspaceId).document();
            property.setId(ref.getId());
            ref.set(toPropertyMap(property)).get();
            return property;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao salvar imóvel.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao salvar imóvel no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean deleteProperty(String workspaceId, String id) {
        try {
            DocumentReference ref = propertiesCol(workspaceId).document(id);
            if (!ref.get().get().exists()) {
                return false;
            }
            ref.delete().get();
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao excluir imóvel.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao excluir imóvel no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public List<AuditLogEntry> findAuditLogs(String workspaceId) {
        try {
            QuerySnapshot snap = auditCol(workspaceId)
                    .orderBy("created_at", Query.Direction.DESCENDING)
                    .get().get();
            List<AuditLogEntry> result = new ArrayList<>();
            for (DocumentSnapshot d : snap.getDocuments()) {
                result.add(fromAuditDoc(d));
            }
            return result;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao buscar auditoria.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao buscar auditoria no Firestore: " + e.getMessage(), e);
        }
    }

    @Override
    public AuditLogEntry appendAuditLog(String workspaceId, AuditLogEntry entry) {
        try {
            DocumentReference ref = auditCol(workspaceId).document();
            entry.setId(ref.getId());
            ref.set(toAuditMap(entry)).get();
            return entry;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrompido ao gravar auditoria.", e);
        } catch (ExecutionException e) {
            throw new IllegalStateException("Erro ao gravar auditoria no Firestore: " + e.getMessage(), e);
        }
    }

    private Map<String, Object> toConfigMap(SystemConfig c) {
        Map<String, Object> map = new HashMap<>();
        map.put("limite_aprovacao", c.getLimiteAprovacao());
        map.put("bloquear_estrutural", c.isBloquearEstrutural());
        map.put("bloquear_condominio", c.isBloquearCondominio());
        map.put("sla_critica_horas", c.getSlaCriticaHoras());
        map.put("sla_alta_horas", c.getSlaAltaHoras());
        map.put("sla_media_horas", c.getSlaMediaHoras());
        map.put("updated_at", c.getUpdatedAt());
        map.put("updated_by", c.getUpdatedBy());
        return map;
    }

    private SystemConfig fromConfigDoc(DocumentSnapshot d) {
        SystemConfig c = new SystemConfig();
        Double lim = d.getDouble("limite_aprovacao");
        c.setLimiteAprovacao(lim != null ? lim : 250.0);
        c.setBloquearEstrutural(Boolean.TRUE.equals(d.getBoolean("bloquear_estrutural")));
        c.setBloquearCondominio(Boolean.TRUE.equals(d.getBoolean("bloquear_condominio")));
        Long sc = d.getLong("sla_critica_horas");
        Long sa = d.getLong("sla_alta_horas");
        Long sm = d.getLong("sla_media_horas");
        c.setSlaCriticaHoras(sc != null ? sc.intValue() : 4);
        c.setSlaAltaHoras(sa != null ? sa.intValue() : 12);
        c.setSlaMediaHoras(sm != null ? sm.intValue() : 48);
        c.setUpdatedAt(d.getString("updated_at"));
        c.setUpdatedBy(d.getString("updated_by"));
        return c;
    }

    private Map<String, Object> toPropertyMap(PropertyUnit p) {
        Map<String, Object> map = new HashMap<>();
        map.put("codigo", p.getCodigo());
        map.put("titulo", p.getTitulo());
        map.put("endereco", p.getEndereco());
        map.put("bairro", p.getBairro());
        map.put("proprietario", p.getProprietario());
        map.put("inquilino", p.getInquilino() != null ? p.getInquilino() : "");
        map.put("email_inquilino", p.getEmailInquilino() != null ? p.getEmailInquilino() : "");
        map.put("status", p.getStatus().name());
        map.put("created_at", p.getCreatedAt());
        return map;
    }

    private PropertyUnit fromPropertyDoc(DocumentSnapshot d) {
        PropertyUnit p = new PropertyUnit();
        p.setId(d.getId());
        p.setCodigo(d.getString("codigo"));
        p.setTitulo(d.getString("titulo"));
        p.setEndereco(d.getString("endereco"));
        p.setBairro(d.getString("bairro"));
        p.setProprietario(d.getString("proprietario"));
        p.setInquilino(d.getString("inquilino"));
        p.setEmailInquilino(d.getString("email_inquilino"));
        String st = d.getString("status");
        p.setStatus(st != null ? PropertyStatus.valueOf(st) : PropertyStatus.LOCADO);
        p.setCreatedAt(d.getString("created_at"));
        return p;
    }

    private Map<String, Object> toTicketMap(Ticket t) {
        Map<String, Object> map = new HashMap<>();
        map.put("codigo", t.getCodigo());
        map.put("imovel_id", t.getImovelId());
        map.put("imovel_nome", t.getImovelNome() != null ? t.getImovelNome() : "");
        map.put("morador_nome", t.getMoradorNome());
        map.put("morador_email", t.getMoradorEmail() != null ? t.getMoradorEmail() : "");
        map.put("categoria", t.getCategoria());
        map.put("urgencia", t.getUrgencia().name());
        map.put("responsabilidade", t.getResponsabilidade().name());
        map.put("descricao_problema", t.getDescricaoProblema());
        map.put("parecer_ia", t.getParecerIa());
        map.put("orcamento_ia", t.getOrcamentoIa());
        map.put("limite_no_momento", t.getLimiteNoMomento());
        map.put("url_foto", t.getUrlFoto());
        map.put("status", t.getStatus().name());
        map.put("prestador_sugerido", t.getPrestadorSugerido() != null ? t.getPrestadorSugerido() : "");
        map.put("custo_final", t.getCustoFinal());
        List<Map<String, Object>> obsList = new ArrayList<>();
        for (TicketNote n : t.getObservacoes()) {
            Map<String, Object> nm = new HashMap<>();
            nm.put("id", n.getId());
            nm.put("autor", n.getAutor());
            nm.put("texto", n.getTexto());
            nm.put("tipo", n.getTipo());
            nm.put("created_at", n.getCreatedAt());
            obsList.add(nm);
        }
        map.put("observacoes", obsList);
        map.put("created_at", t.getCreatedAt());
        map.put("updated_at", t.getUpdatedAt());
        return map;
    }

    @SuppressWarnings("unchecked")
    private Ticket fromTicketDoc(DocumentSnapshot d) {
        Ticket t = new Ticket();
        t.setId(d.getId());
        t.setCodigo(d.getString("codigo"));
        t.setImovelId(d.getString("imovel_id"));
        t.setImovelNome(d.getString("imovel_nome"));
        t.setMoradorNome(d.getString("morador_nome"));
        t.setMoradorEmail(d.getString("morador_email"));
        t.setCategoria(d.getString("categoria"));
        String urg = d.getString("urgencia");
        t.setUrgencia(urg != null ? UrgencyLevel.valueOf(urg) : UrgencyLevel.MEDIA);
        String resp = d.getString("responsabilidade");
        t.setResponsabilidade(resp != null ? ResponsibilityParty.valueOf(resp) : ResponsibilityParty.PROPRIETARIO);
        t.setDescricaoProblema(d.getString("descricao_problema"));
        t.setParecerIa(d.getString("parecer_ia"));
        Double orc = d.getDouble("orcamento_ia");
        t.setOrcamentoIa(orc != null ? orc : 0.0);
        Double lim = d.getDouble("limite_no_momento");
        t.setLimiteNoMomento(lim != null ? lim : 250.0);
        t.setUrlFoto(d.getString("url_foto"));
        String st = d.getString("status");
        t.setStatus(st != null ? TicketStatus.valueOf(st) : TicketStatus.AGUARDANDO_APROVACAO);
        t.setPrestadorSugerido(d.getString("prestador_sugerido"));
        t.setCustoFinal(d.getDouble("custo_final"));
        Object rawObs = d.get("observacoes");
        List<TicketNote> notes = new ArrayList<>();
        if (rawObs instanceof List<?> rawList) {
            for (Object item : rawList) {
                if (item instanceof Map<?, ?> m) {
                    notes.add(new TicketNote(
                            String.valueOf(m.get("id")),
                            String.valueOf(m.get("autor")),
                            String.valueOf(m.get("texto")),
                            String.valueOf(m.get("tipo")),
                            String.valueOf(m.get("created_at"))
                    ));
                }
            }
        }
        t.setObservacoes(notes);
        t.setCreatedAt(d.getString("created_at"));
        t.setUpdatedAt(d.getString("updated_at"));
        return t;
    }

    private Map<String, Object> toAuditMap(AuditLogEntry e) {
        Map<String, Object> map = new HashMap<>();
        map.put("acao", e.getAcao());
        map.put("entidade", e.getEntidade().name());
        map.put("entidade_id", e.getEntidadeId());
        map.put("detalhes", e.getDetalhes());
        map.put("autor", e.getAutor());
        map.put("created_at", e.getCreatedAt());
        return map;
    }

    private AuditLogEntry fromAuditDoc(DocumentSnapshot d) {
        String ent = d.getString("entidade");
        return new AuditLogEntry(
                d.getId(),
                d.getString("acao"),
                ent != null ? AuditEntity.valueOf(ent) : AuditEntity.SISTEMA,
                d.getString("entidade_id"),
                d.getString("detalhes"),
                d.getString("autor"),
                d.getString("created_at")
        );
    }
}
