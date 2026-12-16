import React from "react";
import { cn } from "@/lib/utils";
import type {
  ResponsibilityParty,
  TicketStatus,
  UrgencyLevel,
} from "@/types/roume";

const STATUS_META: Record<
  TicketStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  APROVADO_SISTEMA: {
    label: "Aprovado pelo sistema",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
  },
  AGUARDANDO_APROVACAO: {
    label: "Aguardando aprovação",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
  APROVADO_AGENCIA: {
    label: "Aprovado pela agência",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  REVISAO_MANUAL: {
    label: "Revisão manual",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-500",
  },
  CONCLUIDO: {
    label: "Concluído",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-500",
  },
};

export function StatusBadge({
  status,
  showCode = false,
  className,
}: {
  status: TicketStatus;
  showCode?: boolean;
  className?: string;
}) {
  const meta = STATUS_META[status] ?? STATUS_META.AGUARDANDO_APROVACAO;
  return (
    <span
      title={status}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        meta.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", meta.dotClass)} />
      {showCode ? <span className="font-mono text-[11px]">{status}</span> : meta.label}
    </span>
  );
}

const URGENCY_META: Record<UrgencyLevel, { label: string; cls: string }> = {
  BAIXA: { label: "Baixa", cls: "bg-slate-50 text-slate-600 border-slate-200" },
  MEDIA: { label: "Média", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  ALTA: { label: "Alta", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  CRITICA: { label: "Crítica", cls: "bg-rose-50 text-rose-700 border-rose-200" },
};

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  const meta = URGENCY_META[urgency] ?? URGENCY_META.MEDIA;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
        meta.cls
      )}
    >
      {meta.label}
    </span>
  );
}

const RESP_META: Record<ResponsibilityParty, { label: string; cls: string }> = {
  PROPRIETARIO: {
    label: "Proprietário",
    cls: "bg-sky-50/70 text-sky-800 border-sky-200/80",
  },
  INQUILINO: {
    label: "Inquilino",
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  },
  CONDOMINIO: {
    label: "Condomínio",
    cls: "bg-amber-50/70 text-amber-800 border-amber-200/80",
  },
};

export function ResponsibilityBadge({
  party,
}: {
  party: ResponsibilityParty;
}) {
  const meta = RESP_META[party] ?? RESP_META.PROPRIETARIO;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
        meta.cls
      )}
    >
      {meta.label}
    </span>
  );
}
