package com.roume.backend.controller;

import com.roume.backend.domain.PropertyUnit;
import com.roume.backend.dto.CreatePropertyRequest;
import com.roume.backend.dto.PropertyWithStatsDto;
import com.roume.backend.security.WorkspaceContext;
import com.roume.backend.service.PropertyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/imoveis")
@Tag(name = "Imóveis", description = "Gestão da carteira imobiliária e métricas consolidadas por unidade")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    @Operation(summary = "Lista imóveis da carteira com contagem e orçamento consolidado de chamados")
    public List<PropertyWithStatsDto> list() {
        return propertyService.listWithStats(WorkspaceContext.workspaceId(), WorkspaceContext.actor());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra novo imóvel na carteira")
    public PropertyUnit create(@Valid @RequestBody CreatePropertyRequest request) {
        return propertyService.create(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove imóvel da carteira")
    public void delete(@PathVariable String id) {
        propertyService.delete(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), id);
    }
}
