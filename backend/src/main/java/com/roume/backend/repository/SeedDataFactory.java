package com.roume.backend.repository;

import com.roume.backend.domain.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

public final class SeedDataFactory {

    private SeedDataFactory() {
    }

    private static String minutesAgo(long mins) {
        return Instant.now().minus(mins, ChronoUnit.MINUTES).toString();
    }

    public static SystemConfig initialConfig(String actor) {
        SystemConfig cfg = new SystemConfig();
        cfg.setLimiteAprovacao(250.0);
        cfg.setBloquearEstrutural(true);
        cfg.setBloquearCondominio(true);
        cfg.setSlaCriticaHoras(4);
        cfg.setSlaAltaHoras(12);
        cfg.setSlaMediaHoras(48);
        cfg.setUpdatedAt(minutesAgo(180));
        cfg.setUpdatedBy(actor != null ? actor : "sistema@roume.com.br");
        return cfg;
    }

    public static List<PropertyUnit> initialProperties() {
        List<PropertyUnit> list = new ArrayList<>();

        list.add(prop("IMV-004", "Apartamento 402 · Ed. Paulista Classic",
                "Alameda Campinas, 840 - Ap 402", "Jardins · São Paulo",
                "Henrique Vasconcelos", "Mariana Duarte", "mariana.duarte@exemplo.com",
                PropertyStatus.MANUTENCAO, minutesAgo(60L * 24 * 45)));

        list.add(prop("IMV-089", "Cobertura 1101 · Residencial Horizonte",
                "Rua dos Pinheiros, 1120 - Ap 1101", "Pinheiros · São Paulo",
                "Cláudia Menezes", "Rafael Albuquerque", "rafael.alb@exemplo.com",
                PropertyStatus.MANUTENCAO, minutesAgo(60L * 24 * 60)));

        list.add(prop("IMV-112", "Studio 208 · Vila Mariana Loft",
                "Rua Domingos de Morais, 1450 - Un 208", "Vila Mariana · São Paulo",
                "Investimentos Paulista Ltda", "Camila Nogueira", "camila.nogueira@exemplo.com",
                PropertyStatus.LOCADO, minutesAgo(60L * 24 * 30)));

        list.add(prop("IMV-201", "Casa Térrea 14 · Condomínio Alto da Boa Vista",
                "Rua Vigário João de Pontes, 310 - Casa 14", "Alto da Boa Vista · São Paulo",
                "Eduardo & Beatriz Prado", "Lucas Ferreira", "lucas.ferreira@exemplo.com",
                PropertyStatus.LOCADO, minutesAgo(60L * 24 * 90)));

        list.add(prop("IMV-055", "Conjunto Comercial 704 · Faria Lima Prime",
                "Av. Brig. Faria Lima, 2100 - Sl 704", "Itaim Bibi · São Paulo",
                "Patrimonial Sul S.A.", "Studio Forma Arquitetura", "contato@studioforma.exemplo.com",
                PropertyStatus.MANUTENCAO, minutesAgo(60L * 24 * 20)));

        return list;
    }

    public static List<Ticket> initialTickets() {
        List<Ticket> list = new ArrayList<>();

        list.add(ticket(
                "CHM-2026-041", "IMV-004", "Apartamento 402 · Ed. Paulista Classic",
                "Mariana Duarte", "mariana.duarte@exemplo.com",
                "Hidráulica", UrgencyLevel.ALTA, ResponsibilityParty.PROPRIETARIO,
                "A torneira monocomando do banheiro da suíte está vazando constantemente pela base e acumulando água na bancada.",
                "Desgaste natural de reparo cerâmico e anel de vedação. Intervenção rápida com substituição de componentes padrão. Estimativa paramétrica de mercado: R$ 180,00.",
                180.0, 250.0,
                "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=900",
                TicketStatus.APROVADO_SISTEMA, "Hidráulica Expressa Urbana", null,
                List.of(new TicketNote("n-1", "Motor de Triagem Roume",
                        "Orçamento estimado (R$ 180,00) dentro do limite pré-aprovado (R$ 250,00). Despacho automático liberado.",
                        "SISTEMA", minutesAgo(18))),
                minutesAgo(18), minutesAgo(18)
        ));

        list.add(ticket(
                "CHM-2026-040", "IMV-089", "Cobertura 1101 · Residencial Horizonte",
                "Rafael Albuquerque", "rafael.alb@exemplo.com",
                "Estrutural", UrgencyLevel.CRITICA, ResponsibilityParty.CONDOMINIO,
                "Infiltração severa no teto da sala de estar com bolhas na pintura e gotejamento contínuo próximo ao ponto de iluminação.",
                "Indício de infiltração proveniente de laje superior ou prumada coletiva, com risco elétrico próximo à luminária. Requer vistoria conjunta e notificação ao síndico. Estimativa paramétrica de mercado: R$ 1.240,00.",
                1240.0, 250.0,
                "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=900",
                TicketStatus.AGUARDANDO_APROVACAO, "Engenharia & Impermeabilização Predial", null,
                List.of(new TicketNote("n-2", "Motor de Triagem Roume",
                        "Retido para aprovação da agência: valor acima do limite (R$ 250,00) e classificação Estrutural / Condomínio.",
                        "SISTEMA", minutesAgo(195))),
                minutesAgo(195), minutesAgo(195)
        ));

        list.add(ticket(
                "CHM-2026-039", "IMV-055", "Conjunto Comercial 704 · Faria Lima Prime",
                "Studio Forma Arquitetura", "contato@studioforma.exemplo.com",
                "Serralheria", UrgencyLevel.ALTA, ResponsibilityParty.PROPRIETARIO,
                "A fechadura multiponto da porta principal está travando e impedindo o trancamento completo ao final do expediente.",
                "Travamento mecânico de cilindro/miolo e desalinhamento de lingueta da folha da porta de entrada, afetando segurança patrimonial. Estimativa paramétrica de mercado: R$ 320,00.",
                320.0, 250.0,
                "https://images.unsplash.com/photo-1558025227-2309f7a83d6c?auto=format&fit=crop&q=80&w=900",
                TicketStatus.AGUARDANDO_APROVACAO, "Chaveiro & Serralheria Metropolitana", null,
                List.of(new TicketNote("n-3", "Motor de Triagem Roume",
                        "Orçamento estimado (R$ 320,00) ultrapassa o limite vigente (R$ 250,00). Aguardando decisão do operador.",
                        "SISTEMA", minutesAgo(320))),
                minutesAgo(320), minutesAgo(320)
        ));

        list.add(ticket(
                "CHM-2026-038", "IMV-112", "Studio 208 · Vila Mariana Loft",
                "Camila Nogueira", "camila.nogueira@exemplo.com",
                "Elétrica", UrgencyLevel.BAIXA, ResponsibilityParty.INQUILINO,
                "Duas lâmpadas dicroicas do trilho da cozinha queimaram e o interruptor está com pequena folga no espelho.",
                "Substituição simples de consumível e reaperto de espelho elétrico de superfície sem intervenção no quadro geral (art. 23, Lei 8.245/91). Estimativa paramétrica de mercado: R$ 65,00.",
                65.0, 250.0,
                "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&q=80&w=900",
                TicketStatus.APROVADO_SISTEMA, "Marido de Aluguel & Elétrica Leve", null,
                List.of(new TicketNote("n-4", "Motor de Triagem Roume",
                        "Aprovado automaticamente dentro da faixa de micro-reparos (R$ 65,00 <= R$ 250,00).",
                        "SISTEMA", minutesAgo(540))),
                minutesAgo(540), minutesAgo(540)
        ));

        list.add(ticket(
                "CHM-2026-037", "IMV-201", "Casa Térrea 14 · Condomínio Alto da Boa Vista",
                "Lucas Ferreira", "lucas.ferreira@exemplo.com",
                "Melhoria", UrgencyLevel.BAIXA, ResponsibilityParty.INQUILINO,
                "Solicito autorização para instalação de suporte articulado de TV 65 polegadas no painel de alvenaria da sala.",
                "Solicitação de instalação acessória em alvenaria. Modificações e perfurações dependem de anuência expressa do proprietário. Estimativa paramétrica de mercado: R$ 110,00.",
                110.0, 250.0, null,
                TicketStatus.REVISAO_MANUAL, "Montagem & Instalações Residenciais", null,
                List.of(new TicketNote("n-5", "Operador · Ana Paula",
                        "Encaminhado para confirmação por e-mail do proprietário antes da perfuração.",
                        "OPERADOR", minutesAgo(1440))),
                minutesAgo(1620), minutesAgo(1440)
        ));

        list.add(ticket(
                "CHM-2026-036", "IMV-004", "Apartamento 402 · Ed. Paulista Classic",
                "Mariana Duarte", "mariana.duarte@exemplo.com",
                "Climatização", UrgencyLevel.MEDIA, ResponsibilityParty.PROPRIETARIO,
                "Ar-condicionado split do dormitório voltou a pingar pela unidade evaporadora após 10 minutos ligado.",
                "Obstrução parcial na bandeja de condensado e tubulação de dreno, com limpeza química necessária da turbina interna. Estimativa paramétrica de mercado: R$ 290,00.",
                290.0, 250.0,
                "https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&q=80&w=900",
                TicketStatus.CONCLUIDO, "Climatização & Higienização Split", 275.0,
                List.of(new TicketNote("n-6", "Operador · Ana Paula",
                        "Aprovado pela agência e serviço executado pela Climatização Técnica. Nota fiscal anexada ao repasse.",
                        "OPERADOR", minutesAgo(2880))),
                minutesAgo(3600), minutesAgo(2880)
        ));

        return list;
    }

    public static List<AuditLogEntry> initialAuditLogs() {
        List<AuditLogEntry> logs = new ArrayList<>();
        logs.add(new AuditLogEntry(
                "init-1", "CRIACAO_WORKSPACE", AuditEntity.SISTEMA, "system",
                "Workspace operacional inicializado com limite de pré-aprovação de R$ 250,00.",
                "Sistema Roume", minutesAgo(180)
        ));
        logs.add(new AuditLogEntry(
                "init-2", "DESPACHO_AUTOMATICO", AuditEntity.CHAMADO, "CHM-2026-041",
                "Chamado CHM-2026-041 (IMV-004) aprovado automaticamente por orçamento R$ 180,00 <= R$ 250,00.",
                "Motor de Triagem Roume", minutesAgo(18)
        ));
        logs.add(new AuditLogEntry(
                "init-3", "CONCLUSAO_CHAMADO", AuditEntity.CHAMADO, "CHM-2026-036",
                "Chamado CHM-2026-036 encerrado com custo final apurado de R$ 275,00.",
                "Operador · Ana Paula", minutesAgo(2880)
        ));
        return logs;
    }

    private static PropertyUnit prop(
            String codigo, String titulo, String endereco, String bairro,
            String proprietario, String inquilino, String emailInquilino,
            PropertyStatus status, String createdAt
    ) {
        PropertyUnit p = new PropertyUnit();
        p.setId(codigo);
        p.setCodigo(codigo);
        p.setTitulo(titulo);
        p.setEndereco(endereco);
        p.setBairro(bairro);
        p.setProprietario(proprietario);
        p.setInquilino(inquilino);
        p.setEmailInquilino(emailInquilino);
        p.setStatus(status);
        p.setCreatedAt(createdAt);
        return p;
    }

    private static Ticket ticket(
            String codigo, String imovelId, String imovelNome,
            String moradorNome, String moradorEmail,
            String categoria, UrgencyLevel urgencia, ResponsibilityParty resp,
            String descricao, String parecer, double orcamento, double limite,
            String urlFoto, TicketStatus status, String prestador, Double custoFinal,
            List<TicketNote> notas, String createdAt, String updatedAt
    ) {
        Ticket t = new Ticket();
        t.setId(codigo);
        t.setCodigo(codigo);
        t.setImovelId(imovelId);
        t.setImovelNome(imovelNome);
        t.setMoradorNome(moradorNome);
        t.setMoradorEmail(moradorEmail);
        t.setCategoria(categoria);
        t.setUrgencia(urgencia);
        t.setResponsabilidade(resp);
        t.setDescricaoProblema(descricao);
        t.setParecerIa(parecer);
        t.setOrcamentoIa(orcamento);
        t.setLimiteNoMomento(limite);
        t.setUrlFoto(urlFoto);
        t.setStatus(status);
        t.setPrestadorSugerido(prestador);
        t.setCustoFinal(custoFinal);
        t.setObservacoes(new ArrayList<>(notas));
        t.setCreatedAt(createdAt);
        t.setUpdatedAt(updatedAt);
        return t;
    }
}
