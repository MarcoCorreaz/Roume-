import React, { useMemo, useState } from "react";
import {
  ClipboardList,
  Download,
  Plus,
  Search,
} from "lucide-react";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { ResponsibilityParty, TicketStatus, UrgencyLevel } from "@/types/roume";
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

export default function TicketsPage() {
  const { tickets, config } = useWorkspace();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | TicketStatus>("ALL");
  const [respFilter, setRespFilter] = useState<"ALL" | ResponsibilityParty>("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState<"ALL" | UrgencyLevel>("ALL");
  const [sortBy, setSortBy] = useState<"recent" | "cost_desc" | "urgency">("recent");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [tickets, selectedId]
  );

  const filtered = useMemo(() => {
    const urgencyWeight: Record<UrgencyLevel, number> = {
      CRITICA: 4,
      ALTA: 3,
      MEDIA: 2,
      BAIXA: 1,
    };

    const list = tickets.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (respFilter !== "ALL" && t.responsabilidade !== respFilter) return false;
      if (urgencyFilter !== "ALL" && t.urgencia !== urgencyFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const text =
          `${t.codigo} ${t.imovel_id} ${t.imovel_nome} ${t.morador_nome} ${t.categoria} ${t.descricao_problema}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "cost_desc") {
      return [...list].sort((a, b) => b.orcamento_ia - a.orcamento_ia);
    }
    if (sortBy === "urgency") {
      return [...list].sort(
        (a, b) => urgencyWeight[b.urgencia] - urgencyWeight[a.urgencia]
      );
    }
    return list;
  }, [tickets, statusFilter, respFilter, urgencyFilter, search, sortBy]);

  const handleExportCsv = () => {
    const headers = [
      "Codigo",
      "Imovel",
      "Morador",
      "Categoria",
      "Urgencia",
      "Responsabilidade",
      "Orcamento_Estimado",
      "Status",
      "Criado_Em",
    ];
    const rows = filtered.map((t) => [
      t.codigo,
      t.imovel_id,
      t.morador_nome,
      t.categoria,
      t.urgencia,
      t.responsabilidade,
      t.orcamento_ia.toFixed(2),
      t.status,
      t.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roume-chamados-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Fila de Chamados"
      subtitle="Filtre por status, responsabilidade contratual, urgência ou exporte a operação."
      actions={
        <>
          <Button variant="outline" size="md" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Novo Chamado
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Filter Bar */}
        <div className="surface-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar código, imóvel, morador ou relato..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | TicketStatus)
            }
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-sky-500 focus:outline-none"
          >
            <option value="ALL">Todos os Status</option>
            <option value="AGUARDANDO_APROVACAO">Aguardando Aprovação</option>
            <option value="APROVADO_SISTEMA">Aprovado pelo Sistema</option>
            <option value="APROVADO_AGENCIA">Aprovado pela Agência</option>
            <option value="REVISAO_MANUAL">Revisão Manual</option>
            <option value="CONCLUIDO">Concluído</option>
          </select>

          <select
            value={respFilter}
            onChange={(e) =>
              setRespFilter(e.target.value as "ALL" | ResponsibilityParty)
            }
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-sky-500 focus:outline-none"
          >
            <option value="ALL">Todas Responsabilidades</option>
            <option value="PROPRIETARIO">Proprietário</option>
            <option value="INQUILINO">Inquilino</option>
            <option value="CONDOMINIO">Condomínio</option>
          </select>

          <div className="flex gap-2">
            <select
              value={urgencyFilter}
              onChange={(e) =>
                setUrgencyFilter(e.target.value as "ALL" | UrgencyLevel)
              }
              className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value="ALL">Urgência</option>
              <option value="CRITICA">Crítica</option>
              <option value="ALTA">Alta</option>
              <option value="MEDIA">Média</option>
              <option value="BAIXA">Baixa</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "recent" | "cost_desc" | "urgency")
              }
              className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value="recent">Mais recentes</option>
              <option value="cost_desc">Maior custo</option>
              <option value="urgency">Maior urgência</option>
            </select>
          </div>
        </div>

        {/* Queue List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Nenhum chamado corresponde aos filtros"
            description="Limpe os filtros ou abra um novo chamado para atualizar a fila."
          />
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6">Protocolo</th>
                    <th className="py-3.5 px-4">Imóvel / Morador</th>
                    <th className="py-3.5 px-4">Relato &amp; Categoria</th>
                    <th className="py-3.5 px-4">Encargo</th>
                    <th className="py-3.5 px-4">Orçamento</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      className="hover:bg-sky-50/40 cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-6 whitespace-nowrap font-mono font-semibold text-sky-700">
                        {t.codigo}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          {t.imovel_id}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t.morador_nome}
                        </div>
                      </td>
                      <td className="py-4 px-4 max-w-sm">
                        <p className="text-slate-800 font-medium line-clamp-1">
                          {t.descricao_problema}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[11px] text-slate-500">
                            {t.categoria}
                          </span>
                          <UrgencyBadge urgency={t.urgencia} />
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <ResponsibilityBadge party={t.responsabilidade} />
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(t.orcamento_ia)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap text-slate-500 tabular-nums">
                        {formatDateTime(t.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <TicketDetailDrawer
        ticket={selectedTicket}
        config={config}
        onClose={() => setSelectedId(null)}
      />
      <NewTicketModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </AppShell>
  );
}
