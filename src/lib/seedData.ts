import type {
  AuditLogEntry,
  PropertyUnit,
  SystemConfig,
  Ticket,
} from "@/types/roume";

const minutesAgo = (mins: number) =>
  new Date(Date.now() - mins * 60_000).toISOString();

export const INITIAL_CONFIG: SystemConfig = {
  limite_aprovacao: 250,
  bloquear_estrutural: true,
  bloquear_condominio: true,
  sla_critica_horas: 4,
  sla_alta_horas: 12,
  sla_media_horas: 48,
  updated_at: minutesAgo(180),
  updated_by: "sistema@roume.com.br",
};

export const INITIAL_PROPERTIES: Omit<PropertyUnit, "id">[] = [
  {
    codigo: "IMV-004",
    titulo: "Apartamento 402 · Ed. Paulista Classic",
    endereco: "Alameda Campinas, 840 - Ap 402",
    bairro: "Jardins · São Paulo",
    proprietario: "Henrique Vasconcelos",
    inquilino: "Mariana Duarte",
    email_inquilino: "mariana.duarte@exemplo.com",
    status: "MANUTENCAO",
    created_at: minutesAgo(60 * 24 * 45),
  },
  {
    codigo: "IMV-089",
    titulo: "Cobertura 1101 · Residencial Horizonte",
    endereco: "Rua dos Pinheiros, 1120 - Ap 1101",
    bairro: "Pinheiros · São Paulo",
    proprietario: "Cláudia Menezes",
    inquilino: "Rafael Albuquerque",
    email_inquilino: "rafael.alb@exemplo.com",
    status: "MANUTENCAO",
    created_at: minutesAgo(60 * 24 * 60),
  },
  {
    codigo: "IMV-112",
    titulo: "Studio 208 · Vila Mariana Loft",
    endereco: "Rua Domingos de Morais, 1450 - Un 208",
    bairro: "Vila Mariana · São Paulo",
    proprietario: "Investimentos Paulista Ltda",
    inquilino: "Camila Nogueira",
    email_inquilino: "camila.nogueira@exemplo.com",
    status: "LOCADO",
    created_at: minutesAgo(60 * 24 * 30),
  },
  {
    codigo: "IMV-201",
    titulo: "Casa Térrea 14 · Condomínio Alto da Boa Vista",
    endereco: "Rua Vigário João de Pontes, 310 - Casa 14",
    bairro: "Alto da Boa Vista · São Paulo",
    proprietario: "Eduardo & Beatriz Prado",
    inquilino: "Lucas Ferreira",
    email_inquilino: "lucas.ferreira@exemplo.com",
    status: "LOCADO",
    created_at: minutesAgo(60 * 24 * 90),
  },
  {
    codigo: "IMV-055",
    titulo: "Conjunto Comercial 704 · Faria Lima Prime",
    endereco: "Av. Brig. Faria Lima, 2100 - Sl 704",
    bairro: "Itaim Bibi · São Paulo",
    proprietario: "Patrimonial Sul S.A.",
    inquilino: "Studio Forma Arquitetura",
    email_inquilino: "contato@studioforma.exemplo.com",
    status: "MANUTENCAO",
    created_at: minutesAgo(60 * 24 * 20),
  },
];

export const INITIAL_TICKETS: Omit<Ticket, "id">[] = [
  {
    codigo: "CHM-2026-041",
    imovel_id: "IMV-004",
    imovel_nome: "Apartamento 402 · Ed. Paulista Classic",
    morador_nome: "Mariana Duarte",
    morador_email: "mariana.duarte@exemplo.com",
    categoria: "Hidráulica",
    urgencia: "ALTA",
    responsabilidade: "PROPRIETARIO",
    descricao_problema:
      "A torneira monocomando do banheiro da suíte está vazando constantemente pela base e acumulando água na bancada.",
    parecer_ia:
      "Desgaste natural de reparo cerâmico e anel de vedação. Intervenção rápida com substituição de componentes padrão. Desgaste natural de componentes hidráulicos de uso contínuo (art. 22, Lei 8.245/91). Estimativa paramétrica de mercado: R$ 180,00.",
    orcamento_ia: 180,
    limite_no_momento: 250,
    url_foto:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=900",
    status: "APROVADO_SISTEMA",
    prestador_sugerido: "Hidráulica Expressa Urbana",
    custo_final: null,
    observacoes: [
      {
        id: "n-1",
        autor: "Motor de Triagem Roume",
        texto:
          "Orçamento estimado (R$ 180,00) dentro do limite pré-aprovado (R$ 250,00). Despacho automático liberado.",
        tipo: "SISTEMA",
        created_at: minutesAgo(18),
      },
    ],
    created_at: minutesAgo(18),
    updated_at: minutesAgo(18),
  },
  {
    codigo: "CHM-2026-040",
    imovel_id: "IMV-089",
    imovel_nome: "Cobertura 1101 · Residencial Horizonte",
    morador_nome: "Rafael Albuquerque",
    morador_email: "rafael.alb@exemplo.com",
    categoria: "Estrutural",
    urgencia: "CRITICA",
    responsabilidade: "CONDOMINIO",
    descricao_problema:
      "Infiltração severa no teto da sala de estar com bolhas na pintura e gotejamento contínuo próximo ao ponto de iluminação.",
    parecer_ia:
      "Indício de infiltração proveniente de laje superior ou prumada coletiva, com risco elétrico próximo à luminária. Lei 8.245/91 / Convenção Condominial — requer vistoria técnica conjunta e notificação ao síndico. Estimativa paramétrica de mercado: R$ 1.240,00.",
    orcamento_ia: 1240,
    limite_no_momento: 250,
    url_foto:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=900",
    status: "AGUARDANDO_APROVACAO",
    prestador_sugerido: "Engenharia & Impermeabilização Predial",
    custo_final: null,
    observacoes: [
      {
        id: "n-2",
        autor: "Motor de Triagem Roume",
        texto:
          "Retido para aprovação da agência: valor acima do limite (R$ 250,00) e classificação Estrutural / Condomínio.",
        tipo: "SISTEMA",
        created_at: minutesAgo(195),
      },
    ],
    created_at: minutesAgo(195),
    updated_at: minutesAgo(195),
  },
  {
    codigo: "CHM-2026-039",
    imovel_id: "IMV-055",
    imovel_nome: "Conjunto Comercial 704 · Faria Lima Prime",
    morador_nome: "Studio Forma Arquitetura",
    morador_email: "contato@studioforma.exemplo.com",
    categoria: "Serralheria",
    urgencia: "ALTA",
    responsabilidade: "PROPRIETARIO",
    descricao_problema:
      "A fechadura multiponto da porta principal está travando e impedindo o trancamento completo ao final do expediente.",
    parecer_ia:
      "Travamento mecânico de cilindro/miolo e desalinhamento de lingueta da folha da porta de entrada, afetando segurança patrimonial. Exige substituição do conjunto por chaveiro técnico. Estimativa paramétrica de mercado: R$ 320,00.",
    orcamento_ia: 320,
    limite_no_momento: 250,
    url_foto:
      "https://images.unsplash.com/photo-1558025227-2309f7a83d6c?auto=format&fit=crop&q=80&w=900",
    status: "AGUARDANDO_APROVACAO",
    prestador_sugerido: "Chaveiro & Serralheria Metropolitana",
    custo_final: null,
    observacoes: [
      {
        id: "n-3",
        autor: "Motor de Triagem Roume",
        texto:
          "Orçamento estimado (R$ 320,00) ultrapassa o limite vigente (R$ 250,00). Aguardando decisão do operador.",
        tipo: "SISTEMA",
        created_at: minutesAgo(320),
      },
    ],
    created_at: minutesAgo(320),
    updated_at: minutesAgo(320),
  },
  {
    codigo: "CHM-2026-038",
    imovel_id: "IMV-112",
    imovel_nome: "Studio 208 · Vila Mariana Loft",
    morador_nome: "Camila Nogueira",
    morador_email: "camila.nogueira@exemplo.com",
    categoria: "Elétrica",
    urgencia: "BAIXA",
    responsabilidade: "INQUILINO",
    descricao_problema:
      "Duas lâmpadas dicroicas do trilho da cozinha queimaram e o interruptor está com pequeno folga no espelho.",
    parecer_ia:
      "Substituição simples de consumível e reaperto de espelho elétrico de superfície sem intervenção no quadro geral. Itens consumíveis competem ao inquilino (art. 23, Lei 8.245/91). Estimativa paramétrica de mercado: R$ 65,00.",
    orcamento_ia: 65,
    limite_no_momento: 250,
    url_foto:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&q=80&w=900",
    status: "APROVADO_SISTEMA",
    prestador_sugerido: "Marido de Aluguel & Elétrica Leve",
    custo_final: null,
    observacoes: [
      {
        id: "n-4",
        autor: "Motor de Triagem Roume",
        texto:
          "Aprovado automaticamente dentro da faixa de micro-reparos (R$ 65,00 <= R$ 250,00).",
        tipo: "SISTEMA",
        created_at: minutesAgo(540),
      },
    ],
    created_at: minutesAgo(540),
    updated_at: minutesAgo(540),
  },
  {
    codigo: "CHM-2026-037",
    imovel_id: "IMV-201",
    imovel_nome: "Casa Térrea 14 · Condomínio Alto da Boa Vista",
    morador_nome: "Lucas Ferreira",
    morador_email: "lucas.ferreira@exemplo.com",
    categoria: "Melhoria",
    urgencia: "BAIXA",
    responsabilidade: "INQUILINO",
    descricao_problema:
      "Solicito autorização para instalação de suporte articulado de TV 65 polegadas no painel de alvenaria da sala.",
    parecer_ia:
      "Solicitação de instalação acessória em alvenaria estrutural. Modificações e perfurações dependem de anuência expressa do proprietário conforme cláusula contratual. Estimativa paramétrica de mercado: R$ 110,00.",
    orcamento_ia: 110,
    limite_no_momento: 250,
    url_foto: null,
    status: "REVISAO_MANUAL",
    prestador_sugerido: "Montagem & Instalações Residenciais",
    custo_final: null,
    observacoes: [
      {
        id: "n-5",
        autor: "Operador · Ana Paula",
        texto:
          "Encaminhado para confirmação por e-mail do proprietário antes da perfuração na parede de drywall/alvenaria.",
        tipo: "OPERADOR",
        created_at: minutesAgo(1440),
      },
    ],
    created_at: minutesAgo(1620),
    updated_at: minutesAgo(1440),
  },
  {
    codigo: "CHM-2026-036",
    imovel_id: "IMV-004",
    imovel_nome: "Apartamento 402 · Ed. Paulista Classic",
    morador_nome: "Mariana Duarte",
    morador_email: "mariana.duarte@exemplo.com",
    categoria: "Climatização",
    urgencia: "MEDIA",
    responsabilidade: "PROPRIETARIO",
    descricao_problema:
      "Ar-condicionado split do dormitório voltou a pingar pela unidade evaporadora após 10 minutos ligado.",
    parecer_ia:
      "Obstrução parcial na bandeja de condensado e tubulação de dreno, com limpeza química necessária da turbina interna. Estimativa paramétrica de mercado: R$ 290,00.",
    orcamento_ia: 290,
    limite_no_momento: 250,
    url_foto:
      "https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&q=80&w=900",
    status: "CONCLUIDO",
    prestador_sugerido: "Climatização & Higienização Split",
    custo_final: 275,
    observacoes: [
      {
        id: "n-6",
        autor: "Operador · Ana Paula",
        texto:
          "Aprovado pela agência e serviço executado pela Climatização Técnica. Nota fiscal anexada ao repasse.",
        tipo: "OPERADOR",
        created_at: minutesAgo(2880),
      },
    ],
    created_at: minutesAgo(3600),
    updated_at: minutesAgo(2880),
  },
];

export const INITIAL_AUDIT_LOGS: Omit<AuditLogEntry, "id">[] = [
  {
    acao: "CRIACAO_WORKSPACE",
    entidade: "SISTEMA",
    entidade_id: "system",
    detalhes: "Workspace operacional inicializado com limite de pré-aprovação de R$ 250,00.",
    autor: "Sistema Roume",
    created_at: minutesAgo(180),
  },
  {
    acao: "DESPACHO_AUTOMATICO",
    entidade: "CHAMADO",
    entidade_id: "CHM-2026-041",
    detalhes: "Chamado CHM-2026-041 (IMV-004) aprovado automaticamente por orçamento R$ 180,00 <= R$ 250,00.",
    autor: "Motor de Triagem Roume",
    created_at: minutesAgo(18),
  },
  {
    acao: "CONCLUSAO_CHAMADO",
    entidade: "CHAMADO",
    entidade_id: "CHM-2026-036",
    detalhes: "Chamado CHM-2026-036 encerrado com custo final apurado de R$ 275,00.",
    autor: "Operador · Ana Paula",
    created_at: minutesAgo(2880),
  },
];
