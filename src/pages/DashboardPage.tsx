import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { updateSystemConfig } from "@/lib/firestoreService";
import { cn, formatCurrency, formatRelativeTime } from "@/lib/utils";
import type { Ticket, TicketStatus } from "@/types/roume";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ResponsibilityBadge,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/StatusBadge";
import { TicketDetailDrawer } from "@/components/tickets/TicketDetailDrawer";
import { NewTicketModal } from "@/components/tickets/NewTicketModal";

type FilterTab = "TODOS" | "PENDENTES" | "APROVADOS" | "REVISAO";

export default function DashboardPage() {
  const { user, displayName } = useAuth();
  const { tickets, config, loadingData } = useWorkspace();

  const [limitInput, setLimitInput] = useState(String(config.limite_aprovacao));
  const [savingLimit, setSavingLimit] = useState(false);
  const [filterTab, setFilterTab] = useState<FilterTab>("TODOS");
  const [search, setSearch] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  useEffect(() => {
    setLimitInput(String(config.limite_aprovacao));
  }, [config.limite_aprovacao]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const metrics = useMemo(() => {
    const total = tickets.length;
    const autoCount = tickets.filter(
      (t) => t.status === "APROVADO_SISTEMA"
    ).length;
    const pendingCount = tickets.filter(
      (t) => t.status === "AGUARDANDO_APROVACAO"
    ).length;
    const agencyApproved = tickets.filter(
      (t) => t.status === "APROVADO_AGENCIA"
    ).length;
    const manualReview = tickets.filter(
      (t) => t.status === "REVISAO_MANUAL"
    ).length;
    const doneCount = tickets.filter((t) => t.status === "CONCLUIDO").length;
    const totalBudget = tickets.reduce(
      (acc, t) => acc + Number(t.orcamento_ia || 0),
      0
    );
    const autoRate = total > 0 ? Math.round((autoCount / total) * 100) : 0;

    return {
      total,
      autoCount,
      pendingCount,
      agencyApproved,
      manualReview,
      doneCount,
      totalBudget,
      autoRate,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (filterTab === "PENDENTES" && t.status !== "AGUARDANDO_APROVACAO")
        return false;
      if (
        filterTab === "APROVADOS" &&
        t.status !== "APROVADO_SISTEMA" &&
        t.status !== "APROVADO_AGENCIA"
      )
        return false;
      if (filterTab === "REVISAO" && t.status !== "REVISAO_MANUAL")
        return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const hay =
          `${t.codigo} ${t.imovel_id} ${t.imovel_nome} ${t.descricao_problema} ${t.morador_nome} ${t.categoria}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, filterTab, search]);

  const parsedInputLimit = Number(limitInput.replace(",", "."));
  const simulatedUnderLimit = useMemo(() => {
    const target = Number.isFinite(parsedInputLimit)
      ? parsedInputLimit
      : config.limite_aprovacao;
    return tickets.filter((t) => t.orcamento_ia <= target).length;
  }, [tickets, parsedInputLimit, config.limite_aprovacao]);

  const handleSaveLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const parsed = Number(limitInput.replace(",", "."));
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 100000) {
      toast.error("Informe um limite válido entre R$ 0 e R$ 100.000.");
      return;
    }

    setSavingLimit(true);
    try {
      await updateSystemConfig(
        user.uid,
        { limite_aprovacao: parsed },
        config,
        displayName
      );
      toast.success(
        `Limite pré-aprovado atualizado para ${formatCurrency(parsed)}.`
      );
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao salvar limite."
      );
    } finally {
      setSavingLimit(false);
    }
  };

  return (
    <AppShell
      title="Painel de Triagem"
      subtitle="Monitoramento em tempo real de solicitações, estimativas e despacho automático."
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsNewModalOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Novo Chamado
        </Button>
      }
    >
      <div className="space-y-6">
        {/* KPI Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="surface-card p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total de Chamados</span>
              <ClipboardList className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metrics.total}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.doneCount} concluído(s) no ciclo
            </p>
          </div>

          <div className="surface-card p-5 bg-gradient-to-br from-white to-sky-50/70 border-sky-200/80">
            <div className="flex items-center justify-between text-xs font-medium text-sky-700">
              <span>Taxa de Automação</span>
              <TrendingUp className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-sky-700 tabular-nums">
              {metrics.autoRate}%
            </div>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">
              {metrics.autoCount} de {metrics.total} aprovados pelo sistema
            </p>
          </div>

          <div className="surface-card p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Aguardando Aprovação</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metrics.pendingCount}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.manualReview} em revisão manual
            </p>
          </div>

          <div className="surface-card p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Volume Estimado</span>
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-3 text-2xl xl:text-[26px] font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatCurrency(metrics.totalBudget)}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Soma paramétrica da carteira ativa
            </p>
          </div>
        </section>

        {/* Threshold Control + Distribution */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Financial Limit Form */}
          <div className="lg:col-span-2 surface-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Limite de Pré-Aprovação Automática
                    </h2>
                    <p className="text-xs text-slate-500">
                      Chamados com orçamento até este valor são liberados sem
                      intervenção manual.
                    </p>
                  </div>
                </div>
                <Link
                  to="/regras"
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
                >
                  Todas as regras
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleSaveLimit}
              className="mt-6 flex flex-col sm:flex-row sm:items-end gap-3"
            >
              <div className="w-full sm:w-44 shrink-0">
                <label
                  htmlFor="limite-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Valor Vigente (R$)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-2.5 text-sm font-medium text-slate-500">
                    R$
                  </span>
                  <input
                    id="limite-input"
                    type="number"
                    min={0}
                    max={100000}
                    step="0.01"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={savingLimit}
              >
                {savingLimit ? "Salvando..." : "Atualizar Limite"}
              </Button>

              <div className="sm:ml-auto text-xs text-slate-500 tabular-nums">
                Impacto: <strong className="text-slate-800">{simulatedUnderLimit}</strong> de{" "}
                {metrics.total} chamados cabem neste teto
              </div>
            </form>
          </div>

          {/* Operational Distribution */}
          <div className="surface-card p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Distribuição de Status
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Proporção atual da fila operacional
              </p>
            </div>

            <div className="my-5 space-y-3">
              {[
                {
                  label: "Aprovado pelo Sistema",
                  count: metrics.autoCount,
                  color: "bg-sky-500",
                },
                {
                  label: "Aprovado pela Agência",
                  count: metrics.agencyApproved,
                  color: "bg-emerald-500",
                },
                {
                  label: "Aguardando Aprovação",
                  count: metrics.pendingCount,
                  color: "bg-amber-500",
                },
                {
                  label: "Revisão Manual",
                  count: metrics.manualReview,
                  color: "bg-rose-500",
                },
              ].map((row) => {
                const pct =
                  metrics.total > 0
                    ? Math.round((row.count / metrics.total) * 100)
                    : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">{row.label}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-500", row.color)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tickets Table */}
        <section className="surface-card overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "TODOS", label: "Todos" },
                  { id: "PENDENTES", label: "Aguardando Aprovação" },
                  { id: "APROVADOS", label: "Aprovados" },
                  { id: "REVISAO", label: "Revisão Manual" },
                ] as { id: FilterTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    filterTab === tab.id
                      ? "bg-sky-50 text-sky-700 border border-sky-200"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por imóvel, código ou relato..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {loadingData ? (
            <div className="p-12 text-center text-xs text-slate-500">
              Carregando chamados do Firestore...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ClipboardList}
                title="Nenhum chamado encontrado"
                description="Ajuste o filtro selecionado ou abra um novo chamado para testar a regra automática."
                action={
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => {
                      setFilterTab("TODOS");
                      setSearch("");
                    }}
                  >
                    Limpar filtros
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6">Chamado / Imóvel</th>
                    <th className="py-3.5 px-4">Ocorrência</th>
                    <th className="py-3.5 px-4">Responsável</th>
                    <th className="py-3.5 px-4">Orçamento</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredTickets.map((ticket: Ticket) => (
                    <tr
                      key={ticket.id}
                      onClick={() => setSelectedTicketId(ticket.id)}
                      className="hover:bg-sky-50/35 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 group-hover:bg-sky-100 group-hover:text-sky-600 transition-colors">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-mono text-xs font-semibold text-slate-900">
                              {ticket.imovel_id}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {ticket.codigo}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 max-w-md">
                        <p className="text-xs font-medium text-slate-900 line-clamp-1">
                          {ticket.descricao_problema}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                          <span>{ticket.categoria}</span>
                          <span>•</span>
                          <UrgencyBadge urgency={ticket.urgencia} />
                          <span>•</span>
                          <span>{formatRelativeTime(ticket.created_at)}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <ResponsibilityBadge party={ticket.responsabilidade} />
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-900 tabular-nums text-xs">
                          {formatCurrency(ticket.orcamento_ia)}
                        </span>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={ticket.status} />
                      </td>

                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700 group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-500 transition-colors">
                          Analisar
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <TicketDetailDrawer
        ticket={selectedTicket}
        config={config}
        onClose={() => setSelectedTicketId(null)}
      />

      <NewTicketModal
        open={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
      />
    </AppShell>
  );
}
