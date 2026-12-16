package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.TicketStatus;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateTicketStatusRequest(
        @NotNull(message = "Novo status é obrigatório.")
        TicketStatus status,

        @Size(max = 500)
        String observacao,

        @DecimalMin("0.0")
        @DecimalMax("200000.0")
        @JsonProperty("custo_final")
        Double custoFinal
) {
}
