package com.roume.backend.controller;

import com.roume.backend.config.RoumeProperties;
import com.roume.backend.domain.Ticket;
import com.roume.backend.dto.N8nWebhookTicketRequest;
import com.roume.backend.exception.UnauthorizedException;
import com.roume.backend.service.TicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/webhooks/n8n")
@Tag(name = "Webhooks n8n", description = "Ingestão automatizada de chamados oriundos de orquestradores externos (n8n / WhatsApp)")
public class WebhookController {

    private final TicketService ticketService;
    private final RoumeProperties properties;

    public WebhookController(TicketService ticketService, RoumeProperties properties) {
        this.ticketService = ticketService;
        this.properties = properties;
    }

    @PostMapping("/chamados")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Recebe chamado processado por automação externa e aplica regras de aprovação")
    public Ticket ingestTicket(
            @RequestHeader(value = "X-Roume-Webhook-Secret", required = false) String providedSecret,
            @Valid @RequestBody N8nWebhookTicketRequest request
    ) {
        String configuredSecret = properties.getWebhook().getSecret();
        if (configuredSecret != null && !configuredSecret.isBlank()) {
            if (!configuredSecret.equals(providedSecret)) {
                throw new UnauthorizedException("Segredo de webhook inválido (X-Roume-Webhook-Secret).");
            }
        }
        return ticketService.ingestFromN8nWebhook("demo-workspace", request);
    }
}
