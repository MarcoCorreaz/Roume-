package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.UrgencyLevel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTicketRequest(
        @NotBlank(message = "Código do imóvel é obrigatório.")
        @Size(min = 2, max = 40)
        @JsonProperty("imovel_id")
        String imovelId,

        @Size(max = 140)
        @JsonProperty("imovel_nome")
        String imovelNome,

        @NotBlank(message = "Nome do morador é obrigatório.")
        @Size(min = 1, max = 100)
        @JsonProperty("morador_nome")
        String moradorNome,

        @Email(message = "E-mail do morador inválido.")
        @Size(max = 150)
        @JsonProperty("morador_email")
        String moradorEmail,

        @Size(max = 60)
        String categoria,

        UrgencyLevel urgencia,

        @NotBlank(message = "Descrição do problema é obrigatória.")
        @Size(min = 5, max = 2000, message = "A descrição deve ter entre 5 e 2000 caracteres.")
        @JsonProperty("descricao_problema")
        String descricaoProblema,

        @Size(max = 350000)
        @JsonProperty("url_foto")
        String urlFoto
) {
}
