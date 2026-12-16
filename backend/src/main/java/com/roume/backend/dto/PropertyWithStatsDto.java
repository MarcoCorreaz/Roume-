package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.PropertyStatus;

public record PropertyWithStatsDto(
        String id,
        String codigo,
        String titulo,
        String endereco,
        String bairro,
        String proprietario,
        String inquilino,
        @JsonProperty("email_inquilino") String emailInquilino,
        PropertyStatus status,
        @JsonProperty("created_at") String createdAt,
        @JsonProperty("total_chamados") int totalChamados,
        @JsonProperty("volume_estimado") double volumeEstimado
) {
}
