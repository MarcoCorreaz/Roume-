package com.roume.backend.service;

import com.roume.backend.domain.*;
import com.roume.backend.dto.DashboardSummaryDto;
import com.roume.backend.repository.WorkspaceRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ReportService {

    private final WorkspaceRepository repository;

    public ReportService(WorkspaceRepository repository) {
        this.repository = repository;
    }

    public DashboardSummaryDto getSummary(String workspaceId, String actor) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        List<Ticket> tickets = repository.findAllTickets(workspaceId);
        SystemConfig config = repository.getSystemConfig(workspaceId);

        int total = tickets.size();
        int autoSys = 0;
        int autoAgency = 0;
        int waiting = 0;
        int manualReview = 0;
        int done = 0;
        double totalBudget = 0.0;

        Map<String, double[]> catAgg = new LinkedHashMap<>();
        Map<String, Integer> respAgg = new LinkedHashMap<>();
        respAgg.put(ResponsibilityParty.PROPRIETARIO.name(), 0);
        respAgg.put(ResponsibilityParty.INQUILINO.name(), 0);
        respAgg.put(ResponsibilityParty.CONDOMINIO.name(), 0);

        for (Ticket t : tickets) {
            totalBudget += t.getOrcamentoIa();
            switch (t.getStatus()) {
                case APROVADO_SISTEMA -> autoSys++;
                case APROVADO_AGENCIA -> autoAgency++;
                case AGUARDANDO_APROVACAO -> waiting++;
                case REVISAO_MANUAL -> manualReview++;
                case CONCLUIDO -> done++;
            }

            String cat = (t.getCategoria() != null && !t.getCategoria().isBlank()) ? t.getCategoria() : "Outros";
            double[] entry = catAgg.computeIfAbsent(cat, k -> new double[]{0, 0});
            entry[0] += 1;
            entry[1] += t.getOrcamentoIa();

            if (t.getResponsabilidade() != null) {
                respAgg.merge(t.getResponsabilidade().name(), 1, Integer::sum);
            }
        }

        int autoRate = total > 0 ? (int) Math.round((autoSys * 100.0) / total) : 0;

        List<DashboardSummaryDto.CategoryBreakdown> categories = catAgg.entrySet().stream()
                .map(e -> new DashboardSummaryDto.CategoryBreakdown(
                        e.getKey(),
                        (int) e.getValue()[0],
                        e.getValue()[1]
                ))
                .sorted(Comparator.comparingDouble(DashboardSummaryDto.CategoryBreakdown::volumeEstimado).reversed())
                .toList();

        return new DashboardSummaryDto(
                total,
                autoSys,
                autoAgency,
                waiting,
                manualReview,
                done,
                autoRate,
                totalBudget,
                config.getLimiteAprovacao(),
                categories,
                respAgg
        );
    }

    public List<AuditLogEntry> getAuditLogs(String workspaceId, String actor) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        return repository.findAuditLogs(workspaceId);
    }
}
