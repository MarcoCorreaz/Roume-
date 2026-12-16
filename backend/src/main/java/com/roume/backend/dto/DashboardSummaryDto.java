package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;
import java.util.Map;

public record DashboardSummaryDto(
        @JsonProperty("total_chamados") int totalChamados,
        @JsonProperty("aprovados_sistema") int aprovadosSistema,
        @JsonProperty("aprovados_agencia") int aprovadosAgencia,
        @JsonProperty("aguardando_aprovacao") int aguardandoAprovacao,
        @JsonProperty("revisao_manual") int revisaoManual,
        int concluidos,
        @JsonProperty("taxa_automacao_percent") int taxaAutomacaoPercent,
        @JsonProperty("volume_estimado_total") double volumeEstimadoTotal,
        @JsonProperty("limite_vigente") double limiteVigente,
        @JsonProperty("por_categoria") List<CategoryBreakdown> porCategoria,
        @JsonProperty("por_responsabilidade") Map<String, Integer> porResponsabilidade
) {
    public record CategoryBreakdown(
            String categoria,
            int quantidade,
            @JsonProperty("volume_estimado") double volumeEstimado
    ) {
    }
}
