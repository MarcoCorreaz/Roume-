package com.roume.backend.service;

import com.roume.backend.domain.ResponsibilityParty;
import com.roume.backend.domain.SystemConfig;
import com.roume.backend.domain.TicketStatus;
import com.roume.backend.domain.UrgencyLevel;
import com.roume.backend.dto.TriageResultDto;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
public class TriageEngineService {

    private record TriagePattern(
            List<String> keywords,
            String categoria,
            double baseCost,
            ResponsibilityParty responsabilidade,
            UrgencyLevel urgenciaMin,
            String prestador,
            String diagnostico,
            String baseLegal
    ) {
    }

    private static final List<TriagePattern> PATTERNS = List.of(
            new TriagePattern(
                    List.of("infiltracao", "teto", "laje", "goteira", "apartamento de cima", "vazamento laje"),
                    "Estrutural", 1180.0, ResponsibilityParty.CONDOMINIO, UrgencyLevel.ALTA,
                    "Engenharia & Impermeabilização Predial",
                    "Indício de infiltração proveniente de área comum ou unidade superior, com risco de comprometimento de revestimento.",
                    "Lei 8.245/91 (art. 22) / Convenção Condominial — requer vistoria conjunta e notificação ao síndico."
            ),
            new TriagePattern(
                    List.of("curto", "disjuntor", "cheiro de queimado", "faisca", "quadro eletrico", "sem energia"),
                    "Elétrica", 340.0, ResponsibilityParty.PROPRIETARIO, UrgencyLevel.CRITICA,
                    "Eletricista Predial 24h Credenciado",
                    "Possível sobrecarga de circuito, disjuntor termomagnético fatigado ou falha de isolamento em fiação interna.",
                    "Manutenção corretiva de infraestrutura elétrica embutida é encargo do locador (art. 22, Lei 8.245/91)."
            ),
            new TriagePattern(
                    List.of("gas", "aquecedor", "vazamento de gas", "cheiro de gas"),
                    "Gás & Aquecedor", 420.0, ResponsibilityParty.PROPRIETARIO, UrgencyLevel.CRITICA,
                    "Gasista Certificado & Aquecedores",
                    "Ocorrência crítica envolvendo linha de gás ou aquecedor de passagem. Recomenda-se fechamento do registro e teste de estanqueidade.",
                    "Vício estrutural ou de equipamento essencial ao imóvel — prioridade máxima e aprovação assistida."
            ),
            new TriagePattern(
                    List.of("torneira", "registro", "sifao", "pia", "pingando", "vazando", "vedacao", "flexivel"),
                    "Hidráulica", 175.0, ResponsibilityParty.PROPRIETARIO, UrgencyLevel.MEDIA,
                    "Hidráulica Expressa Urbana",
                    "Desgaste natural de reparo cerâmico, anel de vedação ou engate flexível. Intervenção rápida com substituição de componentes padrão.",
                    "Desgaste natural de componentes hidráulicos de uso contínuo (reparo preventivo de baixo custo)."
            ),
            new TriagePattern(
                    List.of("entupimento", "entupido", "ralo", "esgoto", "vaso sanitario", "caixa de gordura"),
                    "Hidráulica", 230.0, ResponsibilityParty.INQUILINO, UrgencyLevel.ALTA,
                    "Desentupidora Técnica & Hidrojato",
                    "Obstrução localizada em ramal secundário, sifão ou caixa sifonada. Necessita desobstrução mecânica sem quebra de alvenaria.",
                    "Conservação e desobstrução de ramais internos por uso ordinário tendem à responsabilidade do locatário, salvo vício estrutural."
            ),
            new TriagePattern(
                    List.of("lampada", "reator", "interruptor simples", "tomada solta", "controle", "pilha"),
                    "Elétrica", 65.0, ResponsibilityParty.INQUILINO, UrgencyLevel.BAIXA,
                    "Marido de Aluguel & Elétrica Leve",
                    "Substituição simples de consumível ou ajuste de espelho/módulo elétrico de superfície sem intervenção no quadro geral.",
                    "Itens consumíveis e pequenos reparos de uso cotidiano pertencem ao inquilino (art. 23, Lei 8.245/91)."
            ),
            new TriagePattern(
                    List.of("fechadura", "miolo", "chave", "emperrada", "travando", "macaneta", "portao"),
                    "Serralheria", 310.0, ResponsibilityParty.PROPRIETARIO, UrgencyLevel.ALTA,
                    "Chaveiro & Serralheria Metropolitana",
                    "Travamento mecânico de cilindro/miolo ou desalinhamento de lingueta da folha da porta de entrada, afetando segurança e acesso.",
                    "Falha mecânica por fadiga do conjunto de fechadura compromete a segurança e exige substituição."
            ),
            new TriagePattern(
                    List.of("ar condicionado", "ar-condicionado", "split", "dreno", "nao gela", "pingando agua"),
                    "Climatização", 245.0, ResponsibilityParty.INQUILINO, UrgencyLevel.MEDIA,
                    "Climatização & Higienização Split",
                    "Possível obstrução no dreno de condensado ou necessidade de higienização preventiva e verificação de carga térmica.",
                    "Limpeza periódica e desobstrução de dreno do ar-condicionado cabem ao ocupante, salvo defeito de placa/compressor."
            ),
            new TriagePattern(
                    List.of("suporte de tv", "furacao", "prateleira", "cortina", "melhoria", "instalacao"),
                    "Melhoria", 110.0, ResponsibilityParty.INQUILINO, UrgencyLevel.BAIXA,
                    "Montagem & Instalações Residenciais",
                    "Solicitação de instalação acessória ou benfeitoria não essencial. Requer autorização contratual do proprietário para perfuração.",
                    "Modificações estéticas ou instalações em alvenaria dependem de anuência expressa do locador."
            ),
            new TriagePattern(
                    List.of("chuveiro", "resistencia", "ducha", "agua fria"),
                    "Elétrica", 135.0, ResponsibilityParty.INQUILINO, UrgencyLevel.MEDIA,
                    "Eletricista Residencial Ágil",
                    "Queima provável de resistência blindada ou mau contato no conector cerâmico do ponto de ducha.",
                    "Troca de resistência elétrica de chuveiro por desgaste de uso é de responsabilidade do morador."
            ),
            new TriagePattern(
                    List.of("vidro", "janela", "esquadria", "trincado", "quebrado", "persiana"),
                    "Acabamento", 390.0, ResponsibilityParty.PROPRIETARIO, UrgencyLevel.MEDIA,
                    "Vidraçaria & Esquadrias Aliança",
                    "Substituição de lâmina de vidro ou regulagem de roldana/trilho de esquadria para restabelecer vedação acústica e térmica.",
                    "Depende de laudo de vistoria de entrada; falhas de vedação ou ferragem pertencem ao proprietário."
            ),
            new TriagePattern(
                    List.of("mofo", "umidade", "parede descascando", "bolor", "pintura"),
                    "Acabamento", 480.0, ResponsibilityParty.PROPRIETARIO, UrgencyLevel.MEDIA,
                    "Pintura & Tratamento Antimofo",
                    "Presença de umidade ascendente ou condensação severa com descolamento de película acrílica.",
                    "Quando decorrente de capilaridade ou falha de impermeabilização, o reparo compete ao proprietário."
            )
    );

    public TriageResultDto analyze(
            String descricaoProblema,
            String requestedCategoria,
            UrgencyLevel requestedUrgency,
            boolean hasPhoto,
            SystemConfig config
    ) {
        String normalized = normalize(descricaoProblema);
        TriagePattern matched = PATTERNS.stream()
                .filter(p -> p.keywords().stream().anyMatch(kw -> normalized.contains(normalize(kw))))
                .findFirst()
                .orElse(null);

        String categoria = matched != null
                ? matched.categoria()
                : (requestedCategoria != null && !requestedCategoria.isBlank() ? requestedCategoria : "Outros");

        double baseCost = matched != null ? matched.baseCost() : defaultCostForCategory(categoria);

        if (normalized.contains("inundando") || normalized.contains("urgente") || normalized.contains("grave")) {
            baseCost = Math.round(baseCost * 1.15);
        }
        if (normalized.contains("troca completa") || normalized.contains("substituir tudo")) {
            baseCost = Math.round(baseCost * 1.35);
        }

        ResponsibilityParty responsabilidade = matched != null
                ? matched.responsabilidade()
                : switch (categoria) {
                    case "Estrutural" -> ResponsibilityParty.CONDOMINIO;
                    case "Melhoria" -> ResponsibilityParty.INQUILINO;
                    default -> ResponsibilityParty.PROPRIETARIO;
                };

        UrgencyLevel inferredUrgency = matched != null ? matched.urgenciaMin() : UrgencyLevel.MEDIA;
        UrgencyLevel urgencia = (requestedUrgency != null && requestedUrgency.getWeight() >= inferredUrgency.getWeight())
                ? requestedUrgency
                : inferredUrgency;

        String prestador = matched != null ? matched.prestador() : "Prestador Multitécnico Credenciado";
        String photoNote = hasPhoto
                ? " Evidência fotográfica anexada e considerada na triagem visual."
                : " Sem foto anexada; recomenda-se registro fotográfico antes da execução.";

        String formattedCost = String.format(new Locale("pt", "BR"), "%.2f", baseCost);
        String parecer = matched != null
                ? String.format("%s %s%s Estimativa paramétrica de mercado: R$ %s.",
                        matched.diagnostico(), matched.baseLegal(), photoNote, formattedCost)
                : String.format("Análise preliminar para ocorrência na categoria %s. O escopo descrito indica necessidade de vistoria técnica padrão.%s Estimativa inicial de R$ %s.",
                        categoria, photoNote, formattedCost);

        TicketStatus status;
        String ruleReason;

        if (config.isBloquearCondominio() && responsabilidade == ResponsibilityParty.CONDOMINIO) {
            status = TicketStatus.AGUARDANDO_APROVACAO;
            ruleReason = "Retido pela regra de governança: responsabilidade classificada como Condomínio exige validação da agência.";
        } else if (config.isBloquearEstrutural() && ("Estrutural".equalsIgnoreCase(categoria) || urgencia == UrgencyLevel.CRITICA)) {
            status = TicketStatus.AGUARDANDO_APROVACAO;
            ruleReason = "Retido pela regra de segurança: chamados estruturais ou de urgência crítica exigem aprovação humana.";
        } else if (baseCost <= config.getLimiteAprovacao()) {
            status = TicketStatus.APROVADO_SISTEMA;
            ruleReason = String.format(Locale.US,
                    "Aprovado automaticamente: orçamento estimado (R$ %.2f) dentro do limite vigente de R$ %.2f.",
                    baseCost, config.getLimiteAprovacao());
        } else {
            status = TicketStatus.AGUARDANDO_APROVACAO;
            ruleReason = String.format(Locale.US,
                    "Acima do teto automático: orçamento (R$ %.2f) excede o limite vigente de R$ %.2f.",
                    baseCost, config.getLimiteAprovacao());
        }

        return new TriageResultDto(
                categoria,
                urgencia,
                responsabilidade,
                baseCost,
                parecer,
                prestador,
                status,
                ruleReason
        );
    }

    private double defaultCostForCategory(String categoria) {
        return switch (categoria) {
            case "Estrutural" -> 850.0;
            case "Hidráulica" -> 210.0;
            case "Elétrica" -> 195.0;
            case "Climatização" -> 260.0;
            case "Serralheria" -> 290.0;
            case "Gás & Aquecedor" -> 380.0;
            case "Melhoria" -> 130.0;
            default -> 220.0;
        };
    }

    private String normalize(String input) {
        if (input == null) return "";
        String decomposed = Normalizer.normalize(input.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        return decomposed.replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
    }
}
