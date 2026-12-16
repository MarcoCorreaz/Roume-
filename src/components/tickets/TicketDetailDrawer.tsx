import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Building2,
  CheckCircle2,
  Clock,
  FileSearch,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wrench,
  X,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  addTicketNote,
  deleteTicket,
  updateTicketStatus,
} from "@/lib/firestoreService";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import type { SystemConfig, Ticket, TicketStatus } from "@/types/roume";
import { Button } from "@/components/ui/Button";
import {
  ResponsibilityBadge,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/StatusBadge";

interface TicketDetailDrawerProps {
  ticket: Ticket | null;
  config: SystemConfig;
  onClose: () => void;
}

export function TicketDetailDrawer({
  ticket,
  config,
  onClose,
}: TicketDetailDrawerProps) {
  const { user, displayName } = useAuth();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [finalCostInput, setFinalCostInput] = useState("");
  const [photoExpanded, setPhotoExpanded] = useState(false);

  if (!ticket) return null;

  const currentLimit = config.limite_aprovacao;
  const ratio =
    currentLimit > 0
      ? Math.min(100, Math.round((ticket.orcamento_ia / currentLimit) * 100))
      : 100;
  const withinLimit = ticket.orcamento_ia <= currentLimit;

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!user) return;
    setBusyAction(newStatus);
    try {
      const parsedFinalCost =
        newStatus === "CONCLUIDO" && finalCostInput.trim() !== ""
          ? Number(finalCostInput.replace(",", "."))
          : undefined;
      await updateTicketStatus(
        user.uid,
        ticket,
        newStatus,
        displayName,
        undefined,
        parsedFinalCost !== undefined && !Number.isNaN(parsedFinalCost)
          ? parsedFinalCost
          : undefined
      );
      toast.success("Status atualizado no Firestore.");
      if (newStatus === "CONCLUIDO" || newStatus === "APROVADO_AGENCIA") {
        setFinalCostInput("");
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Falha ao atualizar chamado."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !noteText.trim()) return;
    setBusyAction("NOTE");
    try {
      await addTicketNote(user.uid, ticket, displayName, noteText);
      setNoteText("");
      toast.success("Observação registrada.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao salvar observação."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async () => {
    if (!user) return;
    setBusyAction("DELETE");
    try {
      await deleteTicket(user.uid, ticket.id, ticket.codigo, displayName);
      toast.success(`Chamado ${ticket.codigo} removido.`);
      onClose();
    } catch (err: unknown) {
      toast.error("Não foi possível remover o chamado.");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]"
        />

        {/* Drawer */}
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl border-l border-slate-200"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-sky-50/40 px-6 py-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-sky-700 bg-sky-100/80 border border-sky-200 px-2 py-0.5 rounded-md">
                  {ticket.codigo}
                </span>
                <StatusBadge status={ticket.status} />
                <UrgencyBadge urgency={ticket.urgencia} />
              </div>
              <h2 className="mt-2 text-lg font-semibold text-slate-900 truncate">
                {ticket.imovel_id} · {ticket.imovel_nome || "Unidade Residencial"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                Aberto em {formatDateTime(ticket.created_at)} · Categoria{" "}
                <strong className="font-medium text-slate-700">
                  {ticket.categoria}
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-400 hover:text-slate-700 hover:border-slate-300 transition-colors cursor-pointer"
              aria-label="Fechar detalhes"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F8FAFC]">
            {/* Stage 1: Resident report */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <UserCheck className="h-4 w-4 text-sky-600" />
                  1. Solicitação do Morador
                </div>
                <span className="text-xs text-slate-500">
                  {ticket.morador_nome}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-800 bg-slate-50 border border-slate-100 rounded-xl p-4">
                “{ticket.descricao_problema}”
              </p>

              {ticket.url_foto ? (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setPhotoExpanded(!photoExpanded)}
                    className="group relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 cursor-pointer"
                  >
                    <img
                      src={ticket.url_foto}
                      alt={`Evidência do chamado ${ticket.codigo}`}
                      className={cn(
                        "w-full object-cover transition-all duration-300",
                        photoExpanded ? "max-h-[420px]" : "h-48"
                      )}
                    />
                    <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white">
                      {photoExpanded ? "Reduzir foto" : "Ampliar evidência"}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                  <ImageIcon className="h-4 w-4 text-slate-400" />
                  Nenhuma evidência fotográfica anexada a este chamado.
                </div>
              )}
            </section>

            {/* Stage 2: Triage & Financial Rule */}
            <section className="rounded-2xl border border-sky-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700">
                  <ShieldCheck className="h-4 w-4 text-sky-600" />
                  2. Triagem Inteligente &amp; Regra Financeira
                </div>
                <ResponsibilityBadge party={ticket.responsabilidade} />
              </div>

              <p className="text-sm leading-relaxed text-slate-700">
                {ticket.parecer_ia}
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <span className="text-[11px] font-medium text-slate-500 block">
                    Orçamento Estimado
                  </span>
                  <span className="mt-1 text-lg font-semibold text-slate-900 tabular-nums block">
                    {formatCurrency(ticket.orcamento_ia)}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <span className="text-[11px] font-medium text-slate-500 block">
                    Limite Vigente
                  </span>
                  <span className="mt-1 text-lg font-semibold text-sky-700 tabular-nums block">
                    {formatCurrency(currentLimit)}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <span className="text-[11px] font-medium text-slate-500 block">
                    Prestador Sugerido
                  </span>
                  <span className="mt-1 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                    <span className="truncate">{ticket.prestador_sugerido}</span>
                  </span>
                </div>
              </div>

              {/* Budget vs Threshold comparison bar */}
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-slate-600">
                    Comparação com o teto de despacho automático
                  </span>
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      withinLimit ? "text-sky-700" : "text-amber-700"
                    )}
                  >
                    {withinLimit
                      ? "Dentro do limite"
                      : `Excede em ${formatCurrency(ticket.orcamento_ia - currentLimit)}`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      withinLimit ? "bg-sky-500" : "bg-amber-500"
                    )}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Stage 3: Operational Decisions */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                <Building2 className="h-4 w-4 text-sky-600" />
                3. Decisão da Operação
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {ticket.status !== "APROVADO_AGENCIA" &&
                  ticket.status !== "CONCLUIDO" && (
                    <Button
                      variant="primary"
                      size="md"
                      disabled={busyAction !== null}
                      onClick={() => handleStatusChange("APROVADO_AGENCIA")}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {busyAction === "APROVADO_AGENCIA"
                        ? "Aprovando..."
                        : "Aprovar Manualmente"}
                    </Button>
                  )}

                {ticket.status !== "REVISAO_MANUAL" &&
                  ticket.status !== "CONCLUIDO" && (
                    <Button
                      variant="outline"
                      size="md"
                      disabled={busyAction !== null}
                      onClick={() => handleStatusChange("REVISAO_MANUAL")}
                    >
                      <FileSearch className="h-4 w-4" />
                      {busyAction === "REVISAO_MANUAL"
                        ? "Enviando..."
                        : "Solicitar Revisão"}
                    </Button>
                  )}

                {ticket.status !== "CONCLUIDO" && (
                  <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={finalCostInput}
                      onChange={(e) => setFinalCostInput(e.target.value)}
                      placeholder={`Custo final (${ticket.orcamento_ia})`}
                      className="h-10 w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none tabular-nums"
                    />
                    <Button
                      variant="ink"
                      size="md"
                      disabled={busyAction !== null}
                      onClick={() => handleStatusChange("CONCLUIDO")}
                    >
                      {busyAction === "CONCLUIDO"
                        ? "Encerrando..."
                        : "Concluir"}
                    </Button>
                  </div>
                )}
              </div>

              {ticket.custo_final !== null && ticket.custo_final !== undefined && (
                <p className="mt-3 text-xs text-slate-600 tabular-nums">
                  Custo final registrado:{" "}
                  <strong className="font-semibold text-slate-900">
                    {formatCurrency(ticket.custo_final)}
                  </strong>
                </p>
              )}
            </section>

            {/* Stage 4: Timeline & Notes */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                <Clock className="h-4 w-4 text-sky-600" />
                4. Histórico e Anotações
              </div>

              <div className="space-y-3 border-l-2 border-sky-100 pl-4 ml-1.5">
                {(ticket.observacoes || []).map((note) => (
                  <div key={note.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white",
                        note.tipo === "SISTEMA" ? "bg-sky-500" : "bg-slate-700"
                      )}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">
                        {note.autor}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatDateTime(note.created_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {note.texto}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddNote} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Adicionar nota operacional ou instrução ao prestador..."
                  className="flex-1 h-10 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="soft"
                  size="md"
                  disabled={!noteText.trim() || busyAction !== null}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
            </section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4">
            <button
              type="button"
              onClick={handleDelete}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Excluir chamado
            </button>
            <Button variant="outline" size="sm" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
