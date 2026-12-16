package com.roume.backend.service;

import com.roume.backend.domain.*;
import com.roume.backend.dto.CreatePropertyRequest;
import com.roume.backend.dto.PropertyWithStatsDto;
import com.roume.backend.exception.ResourceNotFoundException;
import com.roume.backend.repository.WorkspaceRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class PropertyService {

    private final WorkspaceRepository repository;

    public PropertyService(WorkspaceRepository repository) {
        this.repository = repository;
    }

    public List<PropertyWithStatsDto> listWithStats(String workspaceId, String actor) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        List<PropertyUnit> properties = repository.findAllProperties(workspaceId);
        List<Ticket> tickets = repository.findAllTickets(workspaceId);

        Map<String, Integer> countByCode = new HashMap<>();
        Map<String, Double> budgetByCode = new HashMap<>();
        for (Ticket t : tickets) {
            String code = t.getImovelId();
            countByCode.merge(code, 1, Integer::sum);
            budgetByCode.merge(code, t.getOrcamentoIa(), Double::sum);
        }

        return properties.stream()
                .map(p -> new PropertyWithStatsDto(
                        p.getId(),
                        p.getCodigo(),
                        p.getTitulo(),
                        p.getEndereco(),
                        p.getBairro(),
                        p.getProprietario(),
                        p.getInquilino(),
                        p.getEmailInquilino(),
                        p.getStatus(),
                        p.getCreatedAt(),
                        countByCode.getOrDefault(p.getCodigo(), 0),
                        budgetByCode.getOrDefault(p.getCodigo(), 0.0)
                ))
                .toList();
    }

    public PropertyUnit create(String workspaceId, String actor, CreatePropertyRequest req) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        String now = Instant.now().toString();

        PropertyUnit prop = new PropertyUnit();
        prop.setCodigo(req.codigo().trim().toUpperCase(Locale.ROOT));
        prop.setTitulo(req.titulo().trim());
        prop.setEndereco(req.endereco().trim());
        prop.setBairro(req.bairro().trim());
        prop.setProprietario(req.proprietario().trim());
        prop.setInquilino(req.inquilino() != null ? req.inquilino().trim() : "");
        prop.setEmailInquilino(req.emailInquilino() != null ? req.emailInquilino().trim() : "");
        prop.setStatus(req.status() != null ? req.status() : PropertyStatus.LOCADO);
        prop.setCreatedAt(now);

        PropertyUnit saved = repository.saveProperty(workspaceId, prop);
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                "NOVO_IMOVEL",
                AuditEntity.IMOVEL,
                saved.getCodigo(),
                String.format("Imóvel %s (%s) cadastrado na carteira.", saved.getCodigo(), saved.getTitulo()),
                actor,
                now
        ));
        return saved;
    }

    public void delete(String workspaceId, String actor, String id) {
        repository.ensureWorkspaceSeeded(workspaceId, actor);
        PropertyUnit existing = repository.findPropertyById(workspaceId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado: " + id));
        repository.deleteProperty(workspaceId, id);
        repository.appendAuditLog(workspaceId, new AuditLogEntry(
                null,
                "REMOCAO_IMOVEL",
                AuditEntity.IMOVEL,
                existing.getCodigo(),
                "Imóvel " + existing.getCodigo() + " removido do cadastro.",
                actor,
                Instant.now().toString()
        ));
    }
}
