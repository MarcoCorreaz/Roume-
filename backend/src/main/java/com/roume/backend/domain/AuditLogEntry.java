package com.roume.backend.domain;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AuditLogEntry {

    private String id;
    private String acao;
    private AuditEntity entidade;

    @JsonProperty("entidade_id")
    private String entidadeId;

    private String detalhes;
    private String autor;

    @JsonProperty("created_at")
    private String createdAt;

    public AuditLogEntry() {
    }

    public AuditLogEntry(
            String id,
            String acao,
            AuditEntity entidade,
            String entidadeId,
            String detalhes,
            String autor,
            String createdAt
    ) {
        this.id = id;
        this.acao = acao;
        this.entidade = entidade;
        this.entidadeId = entidadeId;
        this.detalhes = detalhes;
        this.autor = autor;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAcao() {
        return acao;
    }

    public void setAcao(String acao) {
        this.acao = acao;
    }

    public AuditEntity getEntidade() {
        return entidade;
    }

    public void setEntidade(AuditEntity entidade) {
        this.entidade = entidade;
    }

    public String getEntidadeId() {
        return entidadeId;
    }

    public void setEntidadeId(String entidadeId) {
        this.entidadeId = entidadeId;
    }

    public String getDetalhes() {
        return detalhes;
    }

    public void setDetalhes(String detalhes) {
        this.detalhes = detalhes;
    }

    public String getAutor() {
        return autor;
    }

    public void setAutor(String autor) {
        this.autor = autor;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
