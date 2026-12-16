package com.roume.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddTicketNoteRequest(
        @NotBlank(message = "Texto da observação é obrigatório.")
        @Size(min = 2, max = 500)
        String texto
) {
}
