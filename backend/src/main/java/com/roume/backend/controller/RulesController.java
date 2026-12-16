package com.roume.backend.controller;

import com.roume.backend.domain.SystemConfig;
import com.roume.backend.dto.UpdateSystemConfigRequest;
import com.roume.backend.security.WorkspaceContext;
import com.roume.backend.service.RulesService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/regras")
@Tag(name = "Regras & Limite", description = "Configuração do limite pré-aprovado, travas de governança e SLAs")
public class RulesController {

    private final RulesService rulesService;

    public RulesController(RulesService rulesService) {
        this.rulesService = rulesService;
    }

    @GetMapping
    @Operation(summary = "Obtém as regras vigentes do workspace")
    public SystemConfig getRules() {
        return rulesService.getConfig(WorkspaceContext.workspaceId(), WorkspaceContext.actor());
    }

    @PutMapping
    @Operation(summary = "Atualiza limite de pré-aprovação, travas ou SLAs e registra auditoria")
    public SystemConfig updateRules(@Valid @RequestBody UpdateSystemConfigRequest request) {
        return rulesService.updateConfig(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), request);
    }

    @PostMapping("/reset-demo")
    @Operation(summary = "Restaura os dados iniciais de demonstração do workspace")
    public SystemConfig resetDemo() {
        return rulesService.resetDemo(WorkspaceContext.workspaceId(), WorkspaceContext.actor());
    }
}
