package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.UrgencyLevel;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SimulateTriageRequest(
        @NotBlank(message = "Descrição do problema é obrigatória para simulação.")
        @Size(min = 5, max = 2000)
        @JsonProperty("descricao_problema")
        String descricaoProblema,

        String categoria,
        UrgencyLevel urgencia,

        @JsonProperty("has_photo")
        Boolean hasPhoto,

        @DecimalMin("0.0")
        @JsonProperty("limite_override")
        Double limiteOverride
) {
}
