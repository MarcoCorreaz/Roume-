package com.roume.backend.domain;

import com.fasterxml.jackson.annotation.JsonProperty;

public class SystemConfig {

    @JsonProperty("limite_aprovacao")
    private double limiteAprovacao = 250.0;

    @JsonProperty("bloquear_estrutural")
    private boolean bloquearEstrutural = true;

    @JsonProperty("bloquear_condominio")
    private boolean bloquearCondominio = true;

    @JsonProperty("sla_critica_horas")
    private int slaCriticaHoras = 4;

    @JsonProperty("sla_alta_horas")
    private int slaAltaHoras = 12;

    @JsonProperty("sla_media_horas")
    private int slaMediaHoras = 48;

    @JsonProperty("updated_at")
    private String updatedAt;

    @JsonProperty("updated_by")
    private String updatedBy;

    public SystemConfig() {
    }

    public double getLimiteAprovacao() {
        return limiteAprovacao;
    }

    public void setLimiteAprovacao(double limiteAprovacao) {
        this.limiteAprovacao = limiteAprovacao;
    }

    public boolean isBloquearEstrutural() {
        return bloquearEstrutural;
    }

    public void setBloquearEstrutural(boolean bloquearEstrutural) {
        this.bloquearEstrutural = bloquearEstrutural;
    }

    public boolean isBloquearCondominio() {
        return bloquearCondominio;
    }

    public void setBloquearCondominio(boolean bloquearCondominio) {
        this.bloquearCondominio = bloquearCondominio;
    }

    public int getSlaCriticaHoras() {
        return slaCriticaHoras;
    }

    public void setSlaCriticaHoras(int slaCriticaHoras) {
        this.slaCriticaHoras = slaCriticaHoras;
    }

    public int getSlaAltaHoras() {
        return slaAltaHoras;
    }

    public void setSlaAltaHoras(int slaAltaHoras) {
        this.slaAltaHoras = slaAltaHoras;
    }

    public int getSlaMediaHoras() {
        return slaMediaHoras;
    }

    public void setSlaMediaHoras(int slaMediaHoras) {
        this.slaMediaHoras = slaMediaHoras;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getUpdatedBy() {
        return updatedBy;
    }

    public void setUpdatedBy(String updatedBy) {
        this.updatedBy = updatedBy;
    }
}
