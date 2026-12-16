package com.roume.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.roume.backend.domain.PropertyStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreatePropertyRequest(
        @NotBlank(message = "Código do imóvel é obrigatório.")
        @Size(min = 2, max = 30)
        String codigo,

        @NotBlank(message = "Título da unidade é obrigatório.")
        @Size(min = 2, max = 120)
        String titulo,

        @NotBlank(message = "Endereço é obrigatório.")
        @Size(min = 2, max = 200)
        String endereco,

        @NotBlank(message = "Bairro é obrigatório.")
        @Size(min = 1, max = 80)
        String bairro,

        @NotBlank(message = "Proprietário é obrigatório.")
        @Size(min = 2, max = 100)
        String proprietario,

        @Size(max = 100)
        String inquilino,

        @Email
        @Size(max = 150)
        @JsonProperty("email_inquilino")
        String emailInquilino,

        PropertyStatus status
) {
}
