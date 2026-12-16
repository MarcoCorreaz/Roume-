package com.roume.backend.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI roumeOpenApi() {
        final String schemeName = "firebaseBearerAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("Roume API — Manutenção Inteligente para Operações Imobiliárias")
                        .version("2.0.0")
                        .description(
                                "API REST Java + Spring Boot responsável pela triagem técnica de chamados, " +
                                "cálculo paramétrico de orçamento, regras de pré-aprovação, gestão de imóveis, " +
                                "integração com n8n e trilha de auditoria integrada ao Cloud Firestore."
                        )
                        .contact(new Contact().name("Roume Operações").url("https://roume-3611b.web.app")))
                .addSecurityItem(new SecurityRequirement().addList(schemeName))
                .components(new Components().addSecuritySchemes(
                        schemeName,
                        new SecurityScheme()
                                .name(schemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Token ID do Firebase Authentication (quando Firebase Admin estiver ativo).")
                ));
    }
}
