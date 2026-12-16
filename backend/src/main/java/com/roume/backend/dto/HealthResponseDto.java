package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record HealthResponseDto(
        String status,
        String service,
        @JsonProperty("storage_mode") String storageMode,
        @JsonProperty("firebase_enabled") boolean firebaseEnabled,
        @JsonProperty("firebase_project_id") String firebaseProjectId,
        String timestamp
) {
}
