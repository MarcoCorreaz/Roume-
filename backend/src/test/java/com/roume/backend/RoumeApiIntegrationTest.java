package com.roume.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "roume.storage.mode=memory"
})
class RoumeApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthEndpointReturnsUpAndMemoryMode() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("roume-backend"))
                .andExpect(jsonPath("$.storage_mode").value("in-memory"));
    }

    @Test
    void fullTicketRulesPropertyAndAuditFlowWorks() throws Exception {
        String ws = "test-ws-" + System.nanoTime();

        // 1. Seeded tickets are available immediately
        mockMvc.perform(get("/api/v1/chamados").header("X-Workspace-Id", ws))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(6)));

        // 2. Update threshold rule
        mockMvc.perform(put("/api/v1/regras")
                        .header("X-Workspace-Id", ws)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"limite_aprovacao\": 350.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.limite_aprovacao").value(350.0));

        // 3. Create ticket via API -> auto-approved because R$ 175 <= R$ 350
        MvcResult created = mockMvc.perform(post("/api/v1/chamados")
                        .header("X-Workspace-Id", ws)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "imovel_id": "IMV-004",
                                  "morador_nome": "Mariana Duarte",
                                  "categoria": "Hidráulica",
                                  "urgencia": "MEDIA",
                                  "descricao_problema": "A torneira da cozinha está pingando constantemente."
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APROVADO_SISTEMA"))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(created.getResponse().getContentAsString());
        String ticketId = createdNode.get("id").asText();

        // 4. Approve/Conclude ticket with final cost
        mockMvc.perform(patch("/api/v1/chamados/" + ticketId + "/status")
                        .header("X-Workspace-Id", ws)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"CONCLUIDO\", \"custo_final\": 160.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONCLUIDO"))
                .andExpect(jsonPath("$.custo_final").value(160.0));

        // 5. Simulate triage without writing
        mockMvc.perform(post("/api/v1/triagem/simular")
                        .header("X-Workspace-Id", ws)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"descricao_problema\": \"Fechadura da porta travando\", \"limite_override\": 250}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("AGUARDANDO_APROVACAO"));

        // 6. Webhook ingestion for n8n
        mockMvc.perform(post("/api/v1/webhooks/n8n/chamados")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "workspace_id": "%s",
                                  "imovel_id": "IMV-112",
                                  "morador_nome": "Camila Nogueira",
                                  "descricao_problema": "Lâmpada da cozinha queimou.",
                                  "orcamento_ia": 60.0
                                }
                                """.formatted(ws)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APROVADO_SISTEMA"));

        // 7. Summary and properties reflect updates
        mockMvc.perform(get("/api/v1/relatorios/resumo").header("X-Workspace-Id", ws))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total_chamados").value(8))
                .andExpect(jsonPath("$.limite_vigente").value(350.0));

        mockMvc.perform(get("/api/v1/imoveis").header("X-Workspace-Id", ws))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)));

        mockMvc.perform(get("/api/v1/auditoria").header("X-Workspace-Id", ws))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(6))));
    }

    @Test
    void invalidPayloadReturnsValidationErrors() throws Exception {
        mockMvc.perform(post("/api/v1/chamados")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"imovel_id\": \"\", \"morador_nome\": \"\", \"descricao_problema\": \"abc\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation Error"))
                .andExpect(jsonPath("$.fields").exists());
    }
}
