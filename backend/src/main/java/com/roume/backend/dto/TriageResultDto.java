package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.ResponsibilityParty;
import com.roume.backend.domain.TicketStatus;
import com.roume.backend.domain.UrgencyLevel;

public record TriageResultDto(
        String categoria,
        UrgencyLevel urgencia,
        ResponsibilityParty responsabilidade,
        @JsonProperty("orcamento_ia") double orcamentoIa,
        @JsonProperty("parecer_ia") String parecerIa,
        @JsonProperty("prestador_sugerido") String prestadorSugerido,
        TicketStatus status,
        @JsonProperty("rule_reason") String ruleReason
) {
}
