package com.roume.backend.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.auth.FirebaseToken;
import com.roume.backend.config.FirebaseContext;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;

@Component
public class WorkspaceAuthFilter extends OncePerRequestFilter {

    private static final String DEFAULT_WORKSPACE = "demo-workspace";
    private static final String DEFAULT_ACTOR = "Operador Demonstração";

    private final FirebaseContext firebaseContext;
    private final ObjectMapper objectMapper;

    public WorkspaceAuthFilter(FirebaseContext firebaseContext, ObjectMapper objectMapper) {
        this.firebaseContext = firebaseContext;
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            return true;
        }
        String path = request.getRequestURI();
        return path.equals("/api/v1/health")
                || path.startsWith("/api/v1/webhooks/n8n")
                || path.startsWith("/swagger-ui")
                || path.startsWith("/v3/api-docs")
                || path.equals("/swagger-ui.html");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            if (firebaseContext.isEnabled()) {
                String authHeader = request.getHeader("Authorization");
                if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                    writeUnauthorized(response, "Header Authorization Bearer com Firebase ID Token é obrigatório.");
                    return;
                }
                String idToken = authHeader.substring(7).trim();
                try {
                    FirebaseToken decoded = firebaseContext.getFirebaseAuth().verifyIdToken(idToken);
                    String actor = decoded.getEmail() != null && !decoded.getEmail().isBlank()
                            ? decoded.getEmail()
                            : (decoded.getName() != null ? decoded.getName() : "Operador Firebase");
                    WorkspaceContext.set(decoded.getUid(), actor);
                } catch (Exception ex) {
                    writeUnauthorized(response, "Firebase ID Token inválido ou expirado.");
                    return;
                }
            } else {
                String wsHeader = request.getHeader("X-Workspace-Id");
                String actorHeader = request.getHeader("X-Actor-Name");
                String workspaceId = (wsHeader != null && !wsHeader.isBlank()) ? wsHeader.trim() : DEFAULT_WORKSPACE;
                String actor = (actorHeader != null && !actorHeader.isBlank()) ? actorHeader.trim() : DEFAULT_ACTOR;
                WorkspaceContext.set(workspaceId, actor);
            }

            filterChain.doFilter(request, response);
        } finally {
            WorkspaceContext.clear();
        }
    }

    private void writeUnauthorized(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), Map.of(
                "status", 401,
                "error", "Unauthorized",
                "message", message,
                "timestamp", Instant.now().toString()
        ));
    }
}
