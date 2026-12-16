package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record UpdateSystemConfigRequest(
        @DecimalMin(value = "0.0", message = "O limite não pode ser negativo.")
        @DecimalMax(value = "100000.0", message = "O limite máximo permitido é R$ 100.000.")
        @JsonProperty("limite_aprovacao")
        Double limiteAprovacao,

        @JsonProperty("bloquear_estrutural")
        Boolean bloquearEstrutural,

        @JsonProperty("bloquear_condominio")
        Boolean bloquearCondominio,

        @Min(1) @Max(168)
        @JsonProperty("sla_critica_horas")
        Integer slaCriticaHoras,

        @Min(1) @Max(168)
        @JsonProperty("sla_alta_horas")
        Integer slaAltaHoras,

        @Min(1) @Max(336)
        @JsonProperty("sla_media_horas")
        Integer slaMediaHoras
) {
}
