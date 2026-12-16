import { auth } from "@/lib/firebase";
import type {
  AuditLogEntry,
  PropertyUnit,
  SystemConfig,
  Ticket,
  TicketStatus,
} from "@/types/roume";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  ""
);

export function isJavaBackendConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL não configurada.");
  }

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const currentUser = auth.currentUser;
  if (currentUser) {
    const idToken = await currentUser.getIdToken();
    headers.set("Authorization", `Bearer ${idToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(
      errBody?.message || `Erro HTTP ${response.status} na API Java`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const roumeJavaApi = {
  health: () =>
    apiRequest<{
      status: string;
      service: string;
      storage_mode: string;
      firebase_enabled: boolean;
    }>("/api/v1/health"),

  listTickets: () => apiRequest<Ticket[]>("/api/v1/chamados"),

  createTicket: (payload: {
    imovel_id: string;
    imovel_nome?: string;
    morador_nome: string;
    morador_email?: string;
    categoria?: string;
    urgencia?: string;
    descricao_problema: string;
    url_foto?: string | null;
  }) =>
    apiRequest<Ticket>("/api/v1/chamados", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateTicketStatus: (
    id: string,
    status: TicketStatus,
    observacao?: string,
    custo_final?: number | null
  ) =>
    apiRequest<Ticket>(`/api/v1/chamados/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, observacao, custo_final }),
    }),

  getRules: () => apiRequest<SystemConfig>("/api/v1/regras"),

  updateRules: (patch: Partial<SystemConfig>) =>
    apiRequest<SystemConfig>("/api/v1/regras", {
      method: "PUT",
      body: JSON.stringify(patch),
    }),

  listProperties: () => apiRequest<PropertyUnit[]>("/api/v1/imoveis"),

  listAuditLogs: () => apiRequest<AuditLogEntry[]>("/api/v1/auditoria"),
};
