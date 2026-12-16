package com.roume.backend.security;

public final class WorkspaceContext {

    public static final String ATTR_WORKSPACE_ID = "roume.workspaceId";
    public static final String ATTR_ACTOR = "roume.actor";

    private static final ThreadLocal<SessionInfo> CURRENT = new ThreadLocal<>();

    private WorkspaceContext() {
    }

    public static void set(String workspaceId, String actor) {
        CURRENT.set(new SessionInfo(workspaceId, actor));
    }

    public static SessionInfo get() {
        SessionInfo info = CURRENT.get();
        return info != null ? info : new SessionInfo("demo-workspace", "Operador Demonstração");
    }

    public static String workspaceId() {
        return get().workspaceId();
    }

    public static String actor() {
        return get().actor();
    }

    public static void clear() {
        CURRENT.remove();
    }

    public record SessionInfo(String workspaceId, String actor) {
    }
}
