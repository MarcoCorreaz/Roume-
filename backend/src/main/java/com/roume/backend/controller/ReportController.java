package com.roume.backend.controller;

import com.roume.backend.domain.AuditLogEntry;
import com.roume.backend.dto.DashboardSummaryDto;
import com.roume.backend.security.WorkspaceContext;
import com.roume.backend.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Relatórios & Auditoria", description = "Indicadores agregados e trilha de auditoria operacional")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/relatorios/resumo")
    @Operation(summary = "Retorna KPIs agregados, taxa de automação e distribuição por categoria e responsabilidade")
    public DashboardSummaryDto summary() {
        return reportService.getSummary(WorkspaceContext.workspaceId(), WorkspaceContext.actor());
    }

    @GetMapping("/auditoria")
    @Operation(summary = "Lista a trilha de auditoria operacional do workspace")
    public List<AuditLogEntry> auditLogs() {
        return reportService.getAuditLogs(WorkspaceContext.workspaceId(), WorkspaceContext.actor());
    }
}
