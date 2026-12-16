package com.roume.backend.controller;

import com.roume.backend.domain.SystemConfig;
import com.roume.backend.dto.SimulateTriageRequest;
import com.roume.backend.dto.TriageResultDto;
import com.roume.backend.security.WorkspaceContext;
import com.roume.backend.service.RulesService;
import com.roume.backend.service.TriageEngineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/triagem")
@Tag(name = "Triagem Inteligente", description = "Simulação e classificação de chamados segundo Lei do Inquilinato e teto financeiro")
public class TriageController {

    private final TriageEngineService triageEngine;
    private final RulesService rulesService;

    public TriageController(TriageEngineService triageEngine, RulesService rulesService) {
        this.triageEngine = triageEngine;
        this.rulesService = rulesService;
    }

    @PostMapping("/simular")
    @Operation(summary = "Simula triagem sem gravar chamado na fila")
    public TriageResultDto simulate(@Valid @RequestBody SimulateTriageRequest request) {
        SystemConfig base = rulesService.getConfig(WorkspaceContext.workspaceId(), WorkspaceContext.actor());
        SystemConfig effective = new SystemConfig();
        effective.setLimiteAprovacao(request.limiteOverride() != null ? request.limiteOverride() : base.getLimiteAprovacao());
        effective.setBloquearEstrutural(base.isBloquearEstrutural());
        effective.setBloquearCondominio(base.isBloquearCondominio());

        return triageEngine.analyze(
                request.descricaoProblema(),
                request.categoria(),
                request.urgencia(),
                Boolean.TRUE.equals(request.hasPhoto()),
                effective
        );
    }
}
