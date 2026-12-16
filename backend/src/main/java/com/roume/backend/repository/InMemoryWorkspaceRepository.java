package com.roume.backend.repository;

import com.roume.backend.domain.AuditEntity;
import com.roume.backend.domain.AuditLogEntry;
import com.roume.backend.domain.PropertyUnit;
import com.roume.backend.domain.SystemConfig;
import com.roume.backend.domain.Ticket;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class InMemoryWorkspaceRepository implements WorkspaceRepository {

    private static class WorkspaceStore {
        SystemConfig config;
        final Map<String, Ticket> tickets = new ConcurrentHashMap<>();
        final Map<String, PropertyUnit> properties = new ConcurrentHashMap<>();
        final Map<String, AuditLogEntry> auditLogs = new ConcurrentHashMap<>();
    }

    private final Map<String, WorkspaceStore> stores = new ConcurrentHashMap<>();

    private WorkspaceStore getOrSeedStore(String workspaceId, String actor) {
        return stores.computeIfAbsent(workspaceId, id -> {
            WorkspaceStore s = new WorkspaceStore();
            s.config = SeedDataFactory.initialConfig(actor);
            SeedDataFactory.initialProperties().forEach(p -> s.properties.put(p.getId(), p));
            SeedDataFactory.initialTickets().forEach(t -> s.tickets.put(t.getId(), t));
            SeedDataFactory.initialAuditLogs().forEach(a -> s.auditLogs.put(a.getId(), a));
            return s;
        });
    }

    @Override
    public void ensureWorkspaceSeeded(String workspaceId, String actor) {
        getOrSeedStore(workspaceId, actor);
    }

    @Override
    public void resetWorkspace(String workspaceId, String actor) {
        WorkspaceStore s = getOrSeedStore(workspaceId, actor);
        synchronized (s) {
            s.tickets.clear();
            s.properties.clear();
            s.config = SeedDataFactory.initialConfig(actor);
            s.config.setUpdatedAt(Instant.now().toString());
            SeedDataFactory.initialProperties().forEach(p -> s.properties.put(p.getId(), p));
            SeedDataFactory.initialTickets().forEach(t -> s.tickets.put(t.getId(), t));
            String logId = UUID.randomUUID().toString();
            s.auditLogs.put(logId, new AuditLogEntry(
                    logId,
                    "RESET_DEMONSTRACAO",
                    AuditEntity.SISTEMA,
                    "workspace",
                    "Base de demonstração restaurada para o estado inicial padrão.",
                    actor,
                    Instant.now().toString()
            ));
        }
    }

    @Override
    public SystemConfig getSystemConfig(String workspaceId) {
        return getOrSeedStore(workspaceId, "Sistema Roume").config;
    }

    @Override
    public SystemConfig saveSystemConfig(String workspaceId, SystemConfig config) {
        WorkspaceStore s = getOrSeedStore(workspaceId, config.getUpdatedBy());
        s.config = config;
        return config;
    }

    @Override
    public List<Ticket> findAllTickets(String workspaceId) {
        return getOrSeedStore(workspaceId, "Sistema Roume").tickets.values().stream()
                .sorted(Comparator.comparing(Ticket::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    @Override
    public Optional<Ticket> findTicketById(String workspaceId, String id) {
        return Optional.ofNullable(getOrSeedStore(workspaceId, "Sistema Roume").tickets.get(id));
    }

    @Override
    public Ticket saveTicket(String workspaceId, Ticket ticket) {
        if (ticket.getId() == null || ticket.getId().isBlank()) {
            ticket.setId(UUID.randomUUID().toString());
        }
        getOrSeedStore(workspaceId, "Sistema Roume").tickets.put(ticket.getId(), ticket);
        return ticket;
    }

    @Override
    public boolean deleteTicket(String workspaceId, String id) {
        return getOrSeedStore(workspaceId, "Sistema Roume").tickets.remove(id) != null;
    }

    @Override
    public List<PropertyUnit> findAllProperties(String workspaceId) {
        return getOrSeedStore(workspaceId, "Sistema Roume").properties.values().stream()
                .sorted(Comparator.comparing(PropertyUnit::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    @Override
    public Optional<PropertyUnit> findPropertyById(String workspaceId, String id) {
        return Optional.ofNullable(getOrSeedStore(workspaceId, "Sistema Roume").properties.get(id));
    }

    @Override
    public PropertyUnit saveProperty(String workspaceId, PropertyUnit property) {
        if (property.getId() == null || property.getId().isBlank()) {
            property.setId(UUID.randomUUID().toString());
        }
        getOrSeedStore(workspaceId, "Sistema Roume").properties.put(property.getId(), property);
        return property;
    }

    @Override
    public boolean deleteProperty(String workspaceId, String id) {
        return getOrSeedStore(workspaceId, "Sistema Roume").properties.remove(id) != null;
    }

    @Override
    public List<AuditLogEntry> findAuditLogs(String workspaceId) {
        return getOrSeedStore(workspaceId, "Sistema Roume").auditLogs.values().stream()
                .sorted(Comparator.comparing(AuditLogEntry::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    @Override
    public AuditLogEntry appendAuditLog(String workspaceId, AuditLogEntry entry) {
        if (entry.getId() == null || entry.getId().isBlank()) {
            entry.setId(UUID.randomUUID().toString());
        }
        getOrSeedStore(workspaceId, entry.getAutor()).auditLogs.put(entry.getId(), entry);
        return entry;
    }
}
