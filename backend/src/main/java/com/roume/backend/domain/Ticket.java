package com.roume.backend.domain;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.ArrayList;
import java.util.List;

public class Ticket {

    private String id;
    private String codigo;

    @JsonProperty("imovel_id")
    private String imovelId;

    @JsonProperty("imovel_nome")
    private String imovelNome;

    @JsonProperty("morador_nome")
    private String moradorNome;

    @JsonProperty("morador_email")
    private String moradorEmail;

    private String categoria;
    private UrgencyLevel urgencia;
    private ResponsibilityParty responsabilidade;

    @JsonProperty("descricao_problema")
    private String descricaoProblema;

    @JsonProperty("parecer_ia")
    private String parecerIa;

    @JsonProperty("orcamento_ia")
    private double orcamentoIa;

    @JsonProperty("limite_no_momento")
    private double limiteNoMomento;

    @JsonProperty("url_foto")
    private String urlFoto;

    private TicketStatus status;

    @JsonProperty("prestador_sugerido")
    private String prestadorSugerido;

    @JsonProperty("custo_final")
    private Double custoFinal;

    private List<TicketNote> observacoes = new ArrayList<>();

    @JsonProperty("created_at")
    private String createdAt;

    @JsonProperty("updated_at")
    private String updatedAt;

    public Ticket() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getImovelId() {
        return imovelId;
    }

    public void setImovelId(String imovelId) {
        this.imovelId = imovelId;
    }

    public String getImovelNome() {
        return imovelNome;
    }

    public void setImovelNome(String imovelNome) {
        this.imovelNome = imovelNome;
    }

    public String getMoradorNome() {
        return moradorNome;
    }

    public void setMoradorNome(String moradorNome) {
        this.moradorNome = moradorNome;
    }

    public String getMoradorEmail() {
        return moradorEmail;
    }

    public void setMoradorEmail(String moradorEmail) {
        this.moradorEmail = moradorEmail;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public UrgencyLevel getUrgencia() {
        return urgencia;
    }

    public void setUrgencia(UrgencyLevel urgencia) {
        this.urgencia = urgencia;
    }

    public ResponsibilityParty getResponsabilidade() {
        return responsabilidade;
    }

    public void setResponsabilidade(ResponsibilityParty responsabilidade) {
        this.responsabilidade = responsabilidade;
    }

    public String getDescricaoProblema() {
        return descricaoProblema;
    }

    public void setDescricaoProblema(String descricaoProblema) {
        this.descricaoProblema = descricaoProblema;
    }

    public String getParecerIa() {
        return parecerIa;
    }

    public void setParecerIa(String parecerIa) {
        this.parecerIa = parecerIa;
    }

    public double getOrcamentoIa() {
        return orcamentoIa;
    }

    public void setOrcamentoIa(double orcamentoIa) {
        this.orcamentoIa = orcamentoIa;
    }

    public double getLimiteNoMomento() {
        return limiteNoMomento;
    }

    public void setLimiteNoMomento(double limiteNoMomento) {
        this.limiteNoMomento = limiteNoMomento;
    }

    public String getUrlFoto() {
        return urlFoto;
    }

    public void setUrlFoto(String urlFoto) {
        this.urlFoto = urlFoto;
    }

    public TicketStatus getStatus() {
        return status;
    }

    public void setStatus(TicketStatus status) {
        this.status = status;
    }

    public String getPrestadorSugerido() {
        return prestadorSugerido;
    }

    public void setPrestadorSugerido(String prestadorSugerido) {
        this.prestadorSugerido = prestadorSugerido;
    }

    public Double getCustoFinal() {
        return custoFinal;
    }

    public void setCustoFinal(Double custoFinal) {
        this.custoFinal = custoFinal;
    }

    public List<TicketNote> getObservacoes() {
        return observacoes;
    }

    public void setObservacoes(List<TicketNote> observacoes) {
        this.observacoes = observacoes != null ? observacoes : new ArrayList<>();
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }
}
