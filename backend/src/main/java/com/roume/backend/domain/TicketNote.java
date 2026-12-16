package com.roume.backend.domain;

import com.fasterxml.jackson.annotation.JsonProperty;

public class TicketNote {

    private String id;
    private String autor;
    private String texto;
    private String tipo;

    @JsonProperty("created_at")
    private String createdAt;

    public TicketNote() {
    }

    public TicketNote(String id, String autor, String texto, String tipo, String createdAt) {
        this.id = id;
        this.autor = autor;
        this.texto = texto;
        this.tipo = tipo;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAutor() {
        return autor;
    }

    public void setAutor(String autor) {
        this.autor = autor;
    }

    public String getTexto() {
        return texto;
    }

    public void setTexto(String texto) {
        this.texto = texto;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
