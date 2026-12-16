export type TicketStatus =
  | "APROVADO_SISTEMA"
  | "AGUARDANDO_APROVACAO"
  | "APROVADO_AGENCIA"
  | "REVISAO_MANUAL"
  | "CONCLUIDO";

export type UrgencyLevel = "BAIXA" | "MEDIA" | "ALTA" | "CRITICA";

export type ResponsibilityParty = "PROPRIETARIO" | "INQUILINO" | "CONDOMINIO";

export type TicketCategory =
  | "Hidráulica"
  | "Elétrica"
  | "Estrutural"
  | "Serralheria"
  | "Climatização"
  | "Gás & Aquecedor"
  | "Acabamento"
  | "Melhoria"
  | "Outros";

export interface TicketNote {
  id: string;
  autor: string;
  texto: string;
  tipo: "SISTEMA" | "OPERADOR" | "MORADOR";
  created_at: string;
}

export interface Ticket {
  id: string;
  codigo: string;
  imovel_id: string;
  imovel_nome: string;
  morador_nome: string;
  morador_email: string;
  categoria: TicketCategory | string;
  urgencia: UrgencyLevel;
  responsabilidade: ResponsibilityParty;
  descricao_problema: string;
  parecer_ia: string;
  orcamento_ia: number;
  limite_no_momento: number;
  url_foto: string | null;
  status: TicketStatus;
  prestador_sugerido: string;
  custo_final: number | null;
  observacoes: TicketNote[];
  created_at: string;
  updated_at: string;
}

export type PropertyStatus = "LOCADO" | "DISPONIVEL" | "MANUTENCAO";

export interface PropertyUnit {
  id: string;
  codigo: string;
  titulo: string;
  endereco: string;
  bairro: string;
  proprietario: string;
  inquilino: string;
  email_inquilino: string;
  status: PropertyStatus;
  created_at: string;
}

export interface SystemConfig {
  limite_aprovacao: number;
  bloquear_estrutural: boolean;
  bloquear_condominio: boolean;
  sla_critica_horas: number;
  sla_alta_horas: number;
  sla_media_horas: number;
  updated_at: string;
  updated_by: string;
}

export interface AuditLogEntry {
  id: string;
  acao: string;
  entidade: "CHAMADO" | "REGRA" | "IMOVEL" | "SISTEMA";
  entidade_id: string;
  detalhes: string;
  autor: string;
  created_at: string;
}

export interface WorkspaceMeta {
  agencyName: string;
  ownerEmail: string;
  seeded: boolean;
  createdAt: string;
  updatedAt: string;
}
