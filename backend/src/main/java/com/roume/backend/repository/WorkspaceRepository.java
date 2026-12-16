package com.roume.backend.repository;

import com.roume.backend.domain.AuditLogEntry;
import com.roume.backend.domain.PropertyUnit;
import com.roume.backend.domain.SystemConfig;
import com.roume.backend.domain.Ticket;

import java.util.List;
import java.util.Optional;

public interface WorkspaceRepository {

    void ensureWorkspaceSeeded(String workspaceId, String actor);

    void resetWorkspace(String workspaceId, String actor);

    SystemConfig getSystemConfig(String workspaceId);

    SystemConfig saveSystemConfig(String workspaceId, SystemConfig config);

    List<Ticket> findAllTickets(String workspaceId);

    Optional<Ticket> findTicketById(String workspaceId, String id);

    Ticket saveTicket(String workspaceId, Ticket ticket);

    boolean deleteTicket(String workspaceId, String id);

    List<PropertyUnit> findAllProperties(String workspaceId);

    Optional<PropertyUnit> findPropertyById(String workspaceId, String id);

    PropertyUnit saveProperty(String workspaceId, PropertyUnit property);

    boolean deleteProperty(String workspaceId, String id);

    List<AuditLogEntry> findAuditLogs(String workspaceId);

    AuditLogEntry appendAuditLog(String workspaceId, AuditLogEntry entry);
}
