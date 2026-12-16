import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CONFIG,
  INITIAL_PROPERTIES,
  INITIAL_TICKETS,
} from "@/lib/seedData";
import type {
  AuditLogEntry,
  PropertyUnit,
  SystemConfig,
  Ticket,
  TicketNote,
  TicketStatus,
} from "@/types/roume";

const workspaceRef = (uid: string) => doc(db, "workspaces", uid);
const configRef = (uid: string) => doc(db, "workspaces", uid, "config", "system");
const ticketsCol = (uid: string) => collection(db, "workspaces", uid, "chamados");
const propertiesCol = (uid: string) => collection(db, "workspaces", uid, "imoveis");
const auditCol = (uid: string) => collection(db, "workspaces", uid, "auditoria");

async function appendAuditLog(
  uid: string,
  entry: Omit<AuditLogEntry, "id" | "created_at">
) {
  await addDoc(auditCol(uid), {
    ...entry,
    created_at: new Date().toISOString(),
  });
}

const seedLocks = new Map<string, Promise<void>>();

/**
 * Ensures the signed-in operator's workspace is seeded in Firestore on first login.
 * Uses an in-flight lock + deterministic doc IDs so concurrent auth callbacks never duplicate records.
 */
export async function ensureWorkspaceSeeded(
  uid: string,
  ownerEmail: string,
  agencyName = "Roume Operações Imobiliárias"
): Promise<void> {
  const existingLock = seedLocks.get(uid);
  if (existingLock) return existingLock;

  const task = (async () => {
    const wsSnap = await getDoc(workspaceRef(uid));
    if (wsSnap.exists()) return;

    const now = new Date().toISOString();
    const batch = writeBatch(db);

    batch.set(workspaceRef(uid), {
      agencyName,
      ownerEmail,
      seeded: true,
      createdAt: now,
      updatedAt: now,
    });

    batch.set(configRef(uid), {
      ...INITIAL_CONFIG,
      updated_at: now,
      updated_by: ownerEmail || "operador@roume.com.br",
    });

    for (const prop of INITIAL_PROPERTIES) {
      batch.set(doc(propertiesCol(uid), prop.codigo), prop);
    }

    for (const ticket of INITIAL_TICKETS) {
      batch.set(doc(ticketsCol(uid), ticket.codigo), ticket);
    }

    INITIAL_AUDIT_LOGS.forEach((log, idx) => {
      batch.set(doc(auditCol(uid), `init-${idx + 1}`), log);
    });

    await batch.commit();
  })();

  seedLocks.set(uid, task);
  try {
    await task;
  } finally {
    seedLocks.delete(uid);
  }
}

/**
 * Restores a clean demo dataset inside the authenticated workspace.
 */
export async function resetDemoWorkspace(
  uid: string,
  actorEmail: string
): Promise<void> {
  const [existingTickets, existingProps] = await Promise.all([
    getDocs(ticketsCol(uid)),
    getDocs(propertiesCol(uid)),
  ]);

  const batch = writeBatch(db);
  existingTickets.forEach((d) => batch.delete(d.ref));
  existingProps.forEach((d) => batch.delete(d.ref));

  const now = new Date().toISOString();
  batch.set(configRef(uid), {
    ...INITIAL_CONFIG,
    updated_at: now,
    updated_by: actorEmail,
  });

  for (const prop of INITIAL_PROPERTIES) {
    batch.set(doc(propertiesCol(uid)), prop);
  }
  for (const ticket of INITIAL_TICKETS) {
    batch.set(doc(ticketsCol(uid)), ticket);
  }

  batch.set(doc(auditCol(uid)), {
    acao: "RESET_DEMONSTRACAO",
    entidade: "SISTEMA",
    entidade_id: "workspace",
    detalhes: "Base de demonstração restaurada para o estado inicial padrão.",
    autor: actorEmail,
    created_at: now,
  });

  await batch.commit();
}

export function subscribeSystemConfig(
  uid: string,
  onData: (config: SystemConfig) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    configRef(uid),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as SystemConfig);
      } else {
        onData(INITIAL_CONFIG);
      }
    },
    (err) => onError?.(err)
  );
}

export function subscribeTickets(
  uid: string,
  onData: (tickets: Ticket[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(ticketsCol(uid), orderBy("created_at", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Ticket, "id">),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export function subscribeProperties(
  uid: string,
  onData: (properties: PropertyUnit[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(propertiesCol(uid), orderBy("created_at", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PropertyUnit, "id">),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export function subscribeAuditLogs(
  uid: string,
  onData: (logs: AuditLogEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(auditCol(uid), orderBy("created_at", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AuditLogEntry, "id">),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export async function createTicket(
  uid: string,
  payload: Omit<Ticket, "id" | "created_at" | "updated_at">,
  actor: string
): Promise<{ id: string; codigo: string }> {
  const now = new Date().toISOString();
  const docRef = await addDoc(ticketsCol(uid), {
    ...payload,
    created_at: now,
    updated_at: now,
  });

  await appendAuditLog(uid, {
    acao:
      payload.status === "APROVADO_SISTEMA"
        ? "NOVO_CHAMADO_AUTO_APROVADO"
        : "NOVO_CHAMADO_PENDENTE",
    entidade: "CHAMADO",
    entidade_id: payload.codigo,
    detalhes: `Chamado ${payload.codigo} (${payload.imovel_id}) aberto com orçamento estimado de R$ ${payload.orcamento_ia.toFixed(2)} — status ${payload.status}.`,
    autor: actor,
  });

  return { id: docRef.id, codigo: payload.codigo };
}

export async function updateTicketStatus(
  uid: string,
  ticket: Ticket,
  newStatus: TicketStatus,
  actor: string,
  noteText?: string,
  custoFinal?: number | null
): Promise<void> {
  const now = new Date().toISOString();
  const defaultNoteMap: Record<TicketStatus, string> = {
    APROVADO_AGENCIA: `Chamado aprovado manualmente pela operação (${actor}).`,
    REVISAO_MANUAL: `Encaminhado para revisão técnica/orçamentária adicional (${actor}).`,
    CONCLUIDO: `Manutenção concluída e encerrada pela equipe (${actor}).`,
    AGUARDANDO_APROVACAO: `Retornado para fila de aprovação (${actor}).`,
    APROVADO_SISTEMA: `Reclassificado para despacho automático (${actor}).`,
  };

  const newNote: TicketNote = {
    id: `n-${Date.now()}`,
    autor: actor,
    texto: noteText?.trim() || defaultNoteMap[newStatus],
    tipo: "OPERADOR",
    created_at: now,
  };

  const updatedNotes = [...(ticket.observacoes || []), newNote].slice(-50);

  await updateDoc(doc(db, "workspaces", uid, "chamados", ticket.id), {
    status: newStatus,
    custo_final: custoFinal !== undefined ? custoFinal : ticket.custo_final ?? null,
    observacoes: updatedNotes,
    updated_at: now,
  });

  await appendAuditLog(uid, {
    acao: `STATUS_${newStatus}`,
    entidade: "CHAMADO",
    entidade_id: ticket.codigo,
    detalhes: `Chamado ${ticket.codigo} alterado de ${ticket.status} para ${newStatus}.${noteText ? ` Obs: ${noteText}` : ""}`,
    autor: actor,
  });
}

export async function addTicketNote(
  uid: string,
  ticket: Ticket,
  actor: string,
  texto: string
): Promise<void> {
  const now = new Date().toISOString();
  const newNote: TicketNote = {
    id: `n-${Date.now()}`,
    autor: actor,
    texto: texto.trim(),
    tipo: "OPERADOR",
    created_at: now,
  };
  const updatedNotes = [...(ticket.observacoes || []), newNote].slice(-50);

  await updateDoc(doc(db, "workspaces", uid, "chamados", ticket.id), {
    observacoes: updatedNotes,
    updated_at: now,
  });

  await appendAuditLog(uid, {
    acao: "NOTA_CHAMADO",
    entidade: "CHAMADO",
    entidade_id: ticket.codigo,
    detalhes: `Nova anotação operacional adicionada ao chamado ${ticket.codigo}.`,
    autor: actor,
  });
}

export async function deleteTicket(
  uid: string,
  ticketId: string,
  codigo: string,
  actor: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaces", uid, "chamados", ticketId));
  await appendAuditLog(uid, {
    acao: "EXCLUSAO_CHAMADO",
    entidade: "CHAMADO",
    entidade_id: codigo,
    detalhes: `Chamado ${codigo} removido da fila operacional.`,
    autor: actor,
  });
}

export async function updateSystemConfig(
  uid: string,
  patch: Partial<SystemConfig>,
  current: SystemConfig,
  actor: string
): Promise<void> {
  const now = new Date().toISOString();
  const next: SystemConfig = {
    ...current,
    ...patch,
    updated_at: now,
    updated_by: actor,
  };

  await setDoc(configRef(uid), next);

  await appendAuditLog(uid, {
    acao: "ALTERACAO_REGRAS",
    entidade: "REGRA",
    entidade_id: "system",
    detalhes: `Regra atualizada: limite pré-aprovado R$ ${Number(next.limite_aprovacao).toFixed(2)}, bloqueio estrutural=${next.bloquear_estrutural ? "ativo" : "inativo"}, bloqueio condomínio=${next.bloquear_condominio ? "ativo" : "inativo"}.`,
    autor: actor,
  });
}

export async function createProperty(
  uid: string,
  property: Omit<PropertyUnit, "id" | "created_at">,
  actor: string
): Promise<void> {
  const now = new Date().toISOString();
  await addDoc(propertiesCol(uid), {
    ...property,
    created_at: now,
  });

  await appendAuditLog(uid, {
    acao: "NOVO_IMOVEL",
    entidade: "IMOVEL",
    entidade_id: property.codigo,
    detalhes: `Imóvel ${property.codigo} (${property.titulo}) cadastrado na carteira.`,
    autor: actor,
  });
}

export async function deleteProperty(
  uid: string,
  propertyId: string,
  codigo: string,
  actor: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaces", uid, "imoveis", propertyId));
  await appendAuditLog(uid, {
    acao: "REMOCAO_IMOVEL",
    entidade: "IMOVEL",
    entidade_id: codigo,
    detalhes: `Imóvel ${codigo} removido do cadastro.`,
    autor: actor,
  });
}
