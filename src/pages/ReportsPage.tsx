import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { History } from "lucide-react";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { AppShell } from "@/components/layout/AppShell";

const SKY_PALETTE = ["#0EA5E9", "#38BDF8", "#0284C7", "#7DD3FC", "#0369A1"];

export default function ReportsPage() {
  const { tickets, auditLogs } = useWorkspace();

  const byCategory = useMemo(() => {
    const map: Record<string, { name: string; total: number; count: number }> =
      {};
    for (const t of tickets) {
      const key = t.categoria || "Outros";
      if (!map[key]) map[key] = { name: key, total: 0, count: 0 };
      map[key].total += Number(t.orcamento_ia || 0);
      map[key].count += 1;
    }
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [tickets]);

  const byResponsibility = useMemo(() => {
    const labels: Record<string, string> = {
      PROPRIETARIO: "Proprietário",
      INQUILINO: "Inquilino",
      CONDOMINIO: "Condomínio",
    };
    const map: Record<string, number> = {
      PROPRIETARIO: 0,
      INQUILINO: 0,
      CONDOMINIO: 0,
    };
    for (const t of tickets) {
      map[t.responsabilidade] = (map[t.responsabilidade] || 0) + 1;
    }
    return Object.entries(map)
      .filter(([, value]) => value > 0)
      .map(([key, value]) => ({
        name: labels[key] || key,
        value,
      }));
  }, [tickets]);

  return (
    <AppShell
      title="Relatórios & Auditoria"
      subtitle="Indicadores financeiros por categoria, divisão de encargos e histórico imutável no Firestore."
    >
      <div className="space-y-6">
        {/* Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 surface-card p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Volume Orçado por Categoria (R$)
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Soma das estimativas técnicas registradas nos chamados ativos
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={68}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `R$ ${v}`}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val), "Orçamento"]}
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#BAE6FD",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]} fill="#0EA5E9" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-card p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Divisão de Responsabilidade
              </h2>
              <p className="text-xs text-slate-500">
                Enquadramento contratual pela Lei do Inquilinato
              </p>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byResponsibility}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={4}
                    isAnimationActive={false}
                  >
                    {byResponsibility.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={SKY_PALETTE[idx % SKY_PALETTE.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-3">
              {byResponsibility.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: SKY_PALETTE[idx % SKY_PALETTE.length],
                      }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {item.value} chamado(s)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Audit Trail */}
        <section className="surface-card overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-sky-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Trilha de Auditoria em Tempo Real
              </h2>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {auditLogs.length} evento(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Evento</th>
                  <th className="py-3 px-3">Entidade</th>
                  <th className="py-3 px-3">Detalhes</th>
                  <th className="py-3 px-3">Autor</th>
                  <th className="py-3 px-4 text-right">Data / Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] font-semibold text-sky-700">
                      {log.acao}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-700 font-mono">
                      {log.entidade} · {log.entidade_id}
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-sm">
                      {log.detalhes}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-700 font-medium">
                      {log.autor}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap text-slate-500 tabular-nums">
                      {formatDateTime(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
