package com.roume.backend.controller;

import com.roume.backend.domain.ResponsibilityParty;
import com.roume.backend.domain.Ticket;
import com.roume.backend.domain.TicketStatus;
import com.roume.backend.domain.UrgencyLevel;
import com.roume.backend.dto.AddTicketNoteRequest;
import com.roume.backend.dto.CreateTicketRequest;
import com.roume.backend.dto.UpdateTicketStatusRequest;
import com.roume.backend.security.WorkspaceContext;
import com.roume.backend.service.TicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chamados")
@Tag(name = "Chamados", description = "CRUD completo, triagem automática e decisões operacionais de manutenção")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    @Operation(summary = "Lista chamados do workspace com filtros opcionais")
    public List<Ticket> list(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) ResponsibilityParty responsabilidade,
            @RequestParam(required = false) UrgencyLevel urgencia,
            @RequestParam(required = false) String busca
    ) {
        return ticketService.list(
                WorkspaceContext.workspaceId(),
                WorkspaceContext.actor(),
                status,
                responsabilidade,
                urgencia,
                busca
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca detalhes e linha do tempo de um chamado específico")
    public Ticket getById(@PathVariable String id) {
        return ticketService.getById(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Abre um novo chamado executando o motor de triagem e gravando auditoria")
    public Ticket create(@Valid @RequestBody CreateTicketRequest request) {
        return ticketService.create(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), request);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Aprova manualmente, envia para revisão ou conclui um chamado")
    public Ticket updateStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateTicketStatusRequest request
    ) {
        return ticketService.updateStatus(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), id, request);
    }

    @PostMapping("/{id}/notas")
    @Operation(summary = "Adiciona anotação operacional à linha do tempo do chamado")
    public Ticket addNote(
            @PathVariable String id,
            @Valid @RequestBody AddTicketNoteRequest request
    ) {
        return ticketService.addNote(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove um chamado do workspace")
    public void delete(@PathVariable String id) {
        ticketService.delete(WorkspaceContext.workspaceId(), WorkspaceContext.actor(), id);
    }
}
