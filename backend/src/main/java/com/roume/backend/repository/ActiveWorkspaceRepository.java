package com.roume.backend.repository;

import com.roume.backend.config.FirebaseContext;
import com.roume.backend.domain.AuditLogEntry;
import com.roume.backend.domain.PropertyUnit;
import com.roume.backend.domain.SystemConfig;
import com.roume.backend.domain.Ticket;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
@Primary
public class ActiveWorkspaceRepository implements WorkspaceRepository {

    private final FirebaseContext firebaseContext;
    private final FirestoreWorkspaceRepository firestoreRepo;
    private final InMemoryWorkspaceRepository memoryRepo;

    public ActiveWorkspaceRepository(
            FirebaseContext firebaseContext,
            FirestoreWorkspaceRepository firestoreRepo,
            InMemoryWorkspaceRepository memoryRepo
    ) {
        this.firebaseContext = firebaseContext;
        this.firestoreRepo = firestoreRepo;
        this.memoryRepo = memoryRepo;
    }

    private WorkspaceRepository delegate() {
        return firebaseContext.isEnabled() ? firestoreRepo : memoryRepo;
    }

    public String storageModeName() {
        return firebaseContext.isEnabled() ? "firestore" : "in-memory";
    }

    @Override
    public void ensureWorkspaceSeeded(String workspaceId, String actor) {
        delegate().ensureWorkspaceSeeded(workspaceId, actor);
    }

    @Override
    public void resetWorkspace(String workspaceId, String actor) {
        delegate().resetWorkspace(workspaceId, actor);
    }

    @Override
    public SystemConfig getSystemConfig(String workspaceId) {
        return delegate().getSystemConfig(workspaceId);
    }

    @Override
    public SystemConfig saveSystemConfig(String workspaceId, SystemConfig config) {
        return delegate().saveSystemConfig(workspaceId, config);
    }

    @Override
    public List<Ticket> findAllTickets(String workspaceId) {
        return delegate().findAllTickets(workspaceId);
    }

    @Override
    public Optional<Ticket> findTicketById(String workspaceId, String id) {
        return delegate().findTicketById(workspaceId, id);
    }

    @Override
    public Ticket saveTicket(String workspaceId, Ticket ticket) {
        return delegate().saveTicket(workspaceId, ticket);
    }

    @Override
    public boolean deleteTicket(String workspaceId, String id) {
        return delegate().deleteTicket(workspaceId, id);
    }

    @Override
    public List<PropertyUnit> findAllProperties(String workspaceId) {
        return delegate().findAllProperties(workspaceId);
    }

    @Override
    public Optional<PropertyUnit> findPropertyById(String workspaceId, String id) {
        return delegate().findPropertyById(workspaceId, id);
    }

    @Override
    public PropertyUnit saveProperty(String workspaceId, PropertyUnit property) {
        return delegate().saveProperty(workspaceId, property);
    }

    @Override
    public boolean deleteProperty(String workspaceId, String id) {
        return delegate().deleteProperty(workspaceId, id);
    }

    @Override
    public List<AuditLogEntry> findAuditLogs(String workspaceId) {
        return delegate().findAuditLogs(workspaceId);
    }

    @Override
    public AuditLogEntry appendAuditLog(String workspaceId, AuditLogEntry entry) {
        return delegate().appendAuditLog(workspaceId, entry);
    }
}
