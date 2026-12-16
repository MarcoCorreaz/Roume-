import type {
  ResponsibilityParty,
  SystemConfig,
  TicketCategory,
  TicketStatus,
  UrgencyLevel,
} from "@/types/roume";

export interface TriageInput {
  descricao_problema: string;
  categoria?: TicketCategory | string;
  urgencia?: UrgencyLevel;
  hasPhoto?: boolean;
}

export interface TriageResult {
  categoria: TicketCategory;
  urgencia: UrgencyLevel;
  responsabilidade: ResponsibilityParty;
  orcamento_ia: number;
  parecer_ia: string;
  prestador_sugerido: string;
  status: TicketStatus;
  ruleReason: string;
}

interface TriagePattern {
  keywords: string[];
  categoria: TicketCategory;
  baseCost: number;
  responsabilidade: ResponsibilityParty;
  urgenciaMin: UrgencyLevel;
  prestador: string;
  diagnostico: string;
  baseLegal: string;
}

const PATTERNS: TriagePattern[] = [
  {
    keywords: ["infiltracao", "infiltração", "teto", "laje", "goteira", "apartamento de cima", "vazamento laje"],
    categoria: "Estrutural",
    baseCost: 1180,
    responsabilidade: "CONDOMINIO",
    urgenciaMin: "ALTA",
    prestador: "Engenharia & Impermeabilização Predial",
    diagnostico:
      "Indício de infiltração proveniente de área comum ou unidade superior, com risco de comprometimento de revestimento e massa corrida.",
    baseLegal: "Lei 8.245/91 (art. 22) / Convenção Condominial — requer vistoria conjunta e notificação ao síndico.",
  },
  {
    keywords: ["curto", "disjuntor", "cheiro de queimado", "faisca", "faísca", "quadro eletrico", "quadro elétrico", "sem energia"],
    categoria: "Elétrica",
    baseCost: 340,
    responsabilidade: "PROPRIETARIO",
    urgenciaMin: "CRITICA",
    prestador: "Eletricista Predial 24h Credenciado",
    diagnostico:
      "Possível sobrecarga de circuito, disjuntor termomagnético fatigado ou falha de isolamento em fiação interna.",
    baseLegal: "Manutenção corretiva de infraestrutura elétrica embutida é encargo do locador (art. 22, Lei 8.245/91).",
  },
  {
    keywords: ["gas", "gás", "aquecedor", "vazamento de gas", "vazamento de gás", "cheiro de gas"],
    categoria: "Gás & Aquecedor",
    baseCost: 420,
    responsabilidade: "PROPRIETARIO",
    urgenciaMin: "CRITICA",
    prestador: "Gasista Certificado & Aquecedores",
    diagnostico:
      "Ocorrência crítica envolvendo linha de gás ou aquecedor de passagem. Recomenda-se fechamento imediato do registro e teste de estanqueidade.",
    baseLegal: "Vício estrutural ou de equipamento essencial ao imóvel — prioridade máxima e aprovação assistida.",
  },
  {
    keywords: ["torneira", "registro", "sifao", "sifão", "pia", "pingando", "vazando", "vedacao", "vedação", "flexivel", "flexível"],
    categoria: "Hidráulica",
    baseCost: 175,
    responsabilidade: "PROPRIETARIO",
    urgenciaMin: "MEDIA",
    prestador: "Hidráulica Expressa Urbana",
    diagnostico:
      "Desgaste natural de reparo cerâmico, anel de vedação ou engate flexível. Intervenção rápida com substituição de componentes padrão.",
    baseLegal: "Desgaste natural de componentes hidráulicos de uso contínuo (reparo preventivo de baixo custo).",
  },
  {
    keywords: ["entupimento", "entupido", "ralo", "esgoto", "vaso sanitario", "vaso sanitário", "caixa de gordura"],
    categoria: "Hidráulica",
    baseCost: 230,
    responsabilidade: "INQUILINO",
    urgenciaMin: "ALTA",
    prestador: "Desentupidora Técnica & Hidrojato",
    diagnostico:
      "Obstrução localizada em ramal secundário, sifão ou caixa sifonada. Necessita desobstrução mecânica sem quebra de alvenaria.",
    baseLegal: "Conservação e desobstrução de ramais internos por uso ordinário tendem à responsabilidade do locatário, salvo vício estrutural.",
  },
  {
    keywords: ["lampada", "lâmpada", "reator", "interruptor simples", "tomada solta", "controle", "pilha"],
    categoria: "Elétrica",
    baseCost: 65,
    responsabilidade: "INQUILINO",
    urgenciaMin: "BAIXA",
    prestador: "Marido de Aluguel & Elétrica Leve",
    diagnostico:
      "Substituição simples de consumível ou ajuste de espelho/módulo elétrico de superfície sem intervenção no quadro geral.",
    baseLegal: "Itens consumíveis e pequenos reparos de uso cotidiano pertencem ao inquilino (art. 23, Lei 8.245/91).",
  },
  {
    keywords: ["fechadura", "miolo", "chave", "emperrada", "travando", "macaneta", "maçaneta", "portao", "portão"],
    categoria: "Serralheria",
    baseCost: 310,
    responsabilidade: "PROPRIETARIO",
    urgenciaMin: "ALTA",
    prestador: "Chaveiro & Serralheria Metropolitana",
    diagnostico:
      "Travamento mecânico de cilindro/miolo ou desalinhamento de lingueta da folha da porta de entrada, afetando segurança e acesso.",
    baseLegal: "Falha mecânica por fadiga do conjunto de fechadura compromete a segurança e exige substituição.",
  },
  {
    keywords: ["ar condicionado", "ar-condicionado", "split", "dreno", "nao gela", "não gela", "pingando agua"],
    categoria: "Climatização",
    baseCost: 245,
    responsabilidade: "INQUILINO",
    urgenciaMin: "MEDIA",
    prestador: "Climatização & Higienização Split",
    diagnostico:
      "Possível obstrução no dreno de condensado ou necessidade de higienização preventiva e verificação de carga térmica.",
    baseLegal: "Limpeza periódica e desobstrução de dreno do ar-condicionado cabem ao ocupante, salvo defeito de placa/compressor.",
  },
  {
    keywords: ["suporte de tv", "furacao", "furação", "prateleira", "cortina", "melhoria", "instalacao", "instalação"],
    categoria: "Melhoria",
    baseCost: 110,
    responsabilidade: "INQUILINO",
    urgenciaMin: "BAIXA",
    prestador: "Montagem & Instalações Residenciais",
    diagnostico:
      "Solicitação de instalação acessória ou benfeitoria não essencial. Requer autorização contratual do proprietário para perfuração.",
    baseLegal: "Modificações estéticas ou instalações em alvenaria dependem de anuência expressa do locador.",
  },
  {
    keywords: ["chuveiro", "resistencia", "resistência", "ducha", "agua fria", "água fria"],
    categoria: "Elétrica",
    baseCost: 135,
    responsabilidade: "INQUILINO",
    urgenciaMin: "MEDIA",
    prestador: "Eletricista Residencial Ágil",
    diagnostico:
      "Queima provável de resistência blindada ou mau contato no conector cerâmico do ponto de ducha.",
    baseLegal: "Troca de resistência elétrica de chuveiro por desgaste de uso é de responsabilidade do morador.",
  },
  {
    keywords: ["vidro", "janela", "esquadria", "trincado", "quebrado", "persiana"],
    categoria: "Acabamento",
    baseCost: 390,
    responsabilidade: "PROPRIETARIO",
    urgenciaMin: "MEDIA",
    prestador: "Vidraçaria & Esquadrias Aliança",
    diagnostico:
      "Substituição de lâmina de vidro ou regulagem de roldana/trilho de esquadria para restabelecer vedação acústica e térmica.",
    baseLegal: "Depende de laudo de vistoria de entrada; falhas de vedação ou ferragem pertencem ao proprietário.",
  },
  {
    keywords: ["mofo", "umidade", "parede descascando", "bolor", "pintura"],
    categoria: "Acabamento",
    baseCost: 480,
    responsabilidade: "PROPRIETARIO",
    urgenciaMin: "MEDIA",
    prestador: "Pintura & Tratamento Antimofo",
    diagnostico:
      "Presença de umidade ascendente ou condensação severa com descolamento de película acrílica.",
    baseLegal: "Quando decorrente de capilaridade ou falha de impermeabilização, o reparo compete ao proprietário.",
  },
];

const URGENCY_RANK: Record<UrgencyLevel, number> = {
  BAIXA: 1,
  MEDIA: 2,
  ALTA: 3,
  CRITICA: 4,
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function analyzeMaintenanceTicket(
  input: TriageInput,
  config: SystemConfig
): TriageResult {
  const normalized = normalizeText(input.descricao_problema);
  const matched = PATTERNS.find((p) =>
    p.keywords.some((kw) => normalized.includes(normalizeText(kw)))
  );

  let categoria: TicketCategory =
    matched?.categoria ??
    ((input.categoria as TicketCategory) || "Outros");

  let baseCost = matched?.baseCost ?? 220;
  if (!matched) {
    if (categoria === "Estrutural") baseCost = 850;
    else if (categoria === "Hidráulica") baseCost = 210;
    else if (categoria === "Elétrica") baseCost = 195;
    else if (categoria === "Climatização") baseCost = 260;
    else if (categoria === "Serralheria") baseCost = 290;
    else if (categoria === "Gás & Aquecedor") baseCost = 380;
    else if (categoria === "Melhoria") baseCost = 130;
  }

  // Context modifiers from description
  if (normalized.includes("inundando") || normalized.includes("urgente") || normalized.includes("grave")) {
    baseCost = Math.round(baseCost * 1.15);
  }
  if (normalized.includes("troca completa") || normalized.includes("substituir tudo")) {
    baseCost = Math.round(baseCost * 1.35);
  }

  const responsabilidade: ResponsibilityParty =
    matched?.responsabilidade ??
    (categoria === "Estrutural" ? "CONDOMINIO" : categoria === "Melhoria" ? "INQUILINO" : "PROPRIETARIO");

  const inferredUrgency = matched?.urgenciaMin ?? "MEDIA";
  const requestedUrgency = input.urgencia ?? inferredUrgency;
  const urgencia: UrgencyLevel =
    URGENCY_RANK[requestedUrgency] >= URGENCY_RANK[inferredUrgency]
      ? requestedUrgency
      : inferredUrgency;

  const prestador_sugerido =
    matched?.prestador ?? "Prestador Multitécnico Credenciado";

  const photoNote = input.hasPhoto
    ? " Evidência fotográfica anexada e considerada na triagem visual."
    : " Sem foto anexada; recomenda-se registro fotográfico antes da execução.";

  const parecer_ia = matched
    ? `${matched.diagnostico} ${matched.baseLegal}${photoNote} Estimativa paramétrica de mercado: R$ ${baseCost.toFixed(2).replace(".", ",")}.`
    : `Análise preliminar para ocorrência na categoria ${categoria}. O escopo descrito indica necessidade de vistoria técnica padrão.${photoNote} Estimativa inicial de R$ ${baseCost.toFixed(2).replace(".", ",")}.`;

  let status: TicketStatus = "APROVADO_SISTEMA";
  let ruleReason = "";

  if (config.bloquear_condominio && responsabilidade === "CONDOMINIO") {
    status = "AGUARDANDO_APROVACAO";
    ruleReason =
      "Retido pela regra de governança: responsabilidade classificada como Condomínio exige validação da agência.";
  } else if (
    config.bloquear_estrutural &&
    (categoria === "Estrutural" || urgencia === "CRITICA")
  ) {
    status = "AGUARDANDO_APROVACAO";
    ruleReason =
      "Retido pela regra de segurança: chamados estruturais ou de urgência crítica exigem aprovação humana.";
  } else if (baseCost <= config.limite_aprovacao) {
    status = "APROVADO_SISTEMA";
    ruleReason = `Aprovado automaticamente: orçamento estimado (R$ ${baseCost.toFixed(2)}) dentro do limite vigente de R$ ${config.limite_aprovacao.toFixed(2)}.`;
  } else {
    status = "AGUARDANDO_APROVACAO";
    ruleReason = `Acima do teto automático: orçamento (R$ ${baseCost.toFixed(2)}) excede o limite vigente de R$ ${config.limite_aprovacao.toFixed(2)}.`;
  }

  return {
    categoria,
    urgencia,
    responsabilidade,
    orcamento_ia: baseCost,
    parecer_ia,
    prestador_sugerido,
    status,
    ruleReason,
  };
}
