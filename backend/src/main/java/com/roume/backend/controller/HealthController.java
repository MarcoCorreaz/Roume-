package com.roume.backend.controller;

import com.roume.backend.config.FirebaseContext;
import com.roume.backend.dto.HealthResponseDto;
import com.roume.backend.repository.ActiveWorkspaceRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Health", description = "Status do serviço e conectividade com o Firebase")
public class HealthController {

    private final FirebaseContext firebaseContext;
    private final ActiveWorkspaceRepository repository;

    public HealthController(FirebaseContext firebaseContext, ActiveWorkspaceRepository repository) {
        this.firebaseContext = firebaseContext;
        this.repository = repository;
    }

    @GetMapping("/health")
    @Operation(summary = "Verifica saúde da API Java e modo de persistência ativo")
    public HealthResponseDto health() {
        return new HealthResponseDto(
                "UP",
                "roume-backend",
                repository.storageModeName(),
                firebaseContext.isEnabled(),
                firebaseContext.getProjectId(),
                Instant.now().toString()
        );
    }
}
