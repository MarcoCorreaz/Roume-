package com.roume.backend.service;

import com.roume.backend.domain.ResponsibilityParty;
import com.roume.backend.domain.SystemConfig;
import com.roume.backend.domain.TicketStatus;
import com.roume.backend.domain.UrgencyLevel;
import com.roume.backend.dto.TriageResultDto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TriageEngineServiceTest {

    private final TriageEngineService engine = new TriageEngineService();

    @Test
    void shouldAutoApproveSmallPlumbingTicketWithinLimit() {
        SystemConfig cfg = new SystemConfig();
        cfg.setLimiteAprovacao(250.0);
        cfg.setBloquearEstrutural(true);
        cfg.setBloquearCondominio(true);

        TriageResultDto res = engine.analyze(
                "A torneira da cozinha está pingando pelo registro.",
                "Hidráulica",
                UrgencyLevel.MEDIA,
                true,
                cfg
        );

        assertEquals("Hidráulica", res.categoria());
        assertEquals(ResponsibilityParty.PROPRIETARIO, res.responsabilidade());
        assertTrue(res.orcamentoIa() <= 250.0);
        assertEquals(TicketStatus.APROVADO_SISTEMA, res.status());
    }

    @Test
    void shouldHoldCondominiumStructuralLeakEvenIfLimitIsHigh() {
        SystemConfig cfg = new SystemConfig();
        cfg.setLimiteAprovacao(5000.0);
        cfg.setBloquearEstrutural(true);
        cfg.setBloquearCondominio(true);

        TriageResultDto res = engine.analyze(
                "Infiltração no teto da sala vindo do apartamento de cima.",
                "Estrutural",
                UrgencyLevel.ALTA,
                true,
                cfg
        );

        assertEquals("Estrutural", res.categoria());
        assertEquals(ResponsibilityParty.CONDOMINIO, res.responsabilidade());
        assertEquals(TicketStatus.AGUARDANDO_APROVACAO, res.status());
    }

    @Test
    void shouldEscalateCriticalElectricalShortCircuit() {
        SystemConfig cfg = new SystemConfig();
        cfg.setLimiteAprovacao(500.0);
        cfg.setBloquearEstrutural(true);

        TriageResultDto res = engine.analyze(
                "Disjuntor do quadro elétrico com cheiro de queimado e curto.",
                "Elétrica",
                UrgencyLevel.BAIXA,
                false,
                cfg
        );

        assertEquals(UrgencyLevel.CRITICA, res.urgencia());
        assertEquals(TicketStatus.AGUARDANDO_APROVACAO, res.status());
    }
}
