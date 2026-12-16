package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.ResponsibilityParty;
import com.roume.backend.domain.TicketStatus;
import com.roume.backend.domain.UrgencyLevel;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record N8nWebhookTicketRequest(
        @JsonProperty("workspace_id")
        String workspaceId,

        @NotBlank(message = "imovel_id é obrigatório.")
        @Size(min = 2, max = 40)
        @JsonProperty("imovel_id")
        String imovelId,

        @JsonProperty("imovel_nome")
        String imovelNome,

        @JsonProperty("morador_nome")
        String moradorNome,

        @JsonProperty("morador_email")
        String moradorEmail,

        String categoria,
        UrgencyLevel urgencia,
        ResponsibilityParty responsabilidade,

        @NotBlank(message = "descricao_problema é obrigatório.")
        @Size(min = 5, max = 2000)
        @JsonProperty("descricao_problema")
        String descricaoProblema,

        @JsonProperty("parecer_ia")
        String parecerIa,

        @DecimalMin("0.0")
        @DecimalMax("200000.0")
        @JsonProperty("orcamento_ia")
        Double orcamentoIa,

        @JsonProperty("url_foto")
        String urlFoto,

        @JsonProperty("prestador_sugerido")
        String prestadorSugerido,

        TicketStatus status
) {
}
