import React, { useMemo, useState } from "react";
import { Building2, MapPin, Plus, Trash2, User, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { createProperty, deleteProperty } from "@/lib/firestoreService";
import { cn, formatCurrency } from "@/lib/utils";
import type { PropertyStatus } from "@/types/roume";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

const STATUS_STYLE: Record<PropertyStatus, { label: string; cls: string }> = {
  LOCADO: {
    label: "Locado",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  MANUTENCAO: {
    label: "Em Manutenção",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  DISPONIVEL: {
    label: "Disponível",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export default function PropertiesPage() {
  const { user, displayName } = useAuth();
  const { properties, tickets } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [codigo, setCodigo] = useState("");
  const [titulo, setTitulo] = useState("");
  const [endereco, setEndereco] = useState("");
  const [bairro, setBairro] = useState("");
  const [proprietario, setProprietario] = useState("");
  const [inquilino, setInquilino] = useState("");
  const [emailInquilino, setEmailInquilino] = useState("");
  const [status, setStatus] = useState<PropertyStatus>("LOCADO");

  const statsByCode = useMemo(() => {
    const map: Record<string, { count: number; totalBudget: number }> = {};
    for (const t of tickets) {
      if (!map[t.imovel_id]) map[t.imovel_id] = { count: 0, totalBudget: 0 };
      map[t.imovel_id].count += 1;
      map[t.imovel_id].totalBudget += Number(t.orcamento_ia || 0);
    }
    return map;
  }, [tickets]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await createProperty(
        user.uid,
        {
          codigo: codigo.trim().toUpperCase(),
          titulo: titulo.trim(),
          endereco: endereco.trim(),
          bairro: bairro.trim(),
          proprietario: proprietario.trim(),
          inquilino: inquilino.trim(),
          email_inquilino: emailInquilino.trim(),
          status,
        },
        displayName
      );
      toast.success("Imóvel adicionado ao Firestore.");
      setModalOpen(false);
      setCodigo("");
      setTitulo("");
      setEndereco("");
      setBairro("");
      setProprietario("");
      setInquilino("");
      setEmailInquilino("");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao cadastrar imóvel."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, propCodigo: string) => {
    if (!user) return;
    try {
      await deleteProperty(user.uid, id, propCodigo, displayName);
      toast.success(`Imóvel ${propCodigo} removido.`);
    } catch {
      toast.error("Erro ao remover imóvel.");
    }
  };

  return (
    <AppShell
      title="Carteira de Imóveis"
      subtitle="Unidades administradas com histórico consolidado de chamados e orçamento."
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setModalOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Cadastrar Imóvel
        </Button>
      }
    >
      {properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Nenhum imóvel cadastrado"
          description="Adicione unidades imobiliárias para associar chamados de manutenção."
          action={
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Cadastrar Primeiro Imóvel
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {properties.map((prop) => {
            const st = STATUS_STYLE[prop.status] ?? STATUS_STYLE.LOCADO;
            const stats = statsByCode[prop.codigo] || {
              count: 0,
              totalBudget: 0,
            };
            return (
              <div
                key={prop.id}
                className="surface-card surface-card-hover p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-md">
                      {prop.codigo}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                        st.cls
                      )}
                    >
                      {st.label}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-slate-900">
                    {prop.titulo}
                  </h3>

                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                    <span>
                      {prop.endereco} · {prop.bairro}
                    </span>
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Proprietário</span>
                      <span className="font-medium text-slate-800 truncate max-w-[170px]">
                        {prop.proprietario}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1">
                        <User className="h-3 w-3" /> Inquilino
                      </span>
                      <span className="font-medium text-slate-800 truncate max-w-[170px]">
                        {prop.inquilino || "Sem ocupação"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      Chamados / Estimativa
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {stats.count} · {formatCurrency(stats.totalBudget)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(prop.id, prop.codigo)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Remover imóvel"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal New Property */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Novo Imóvel na Carteira
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Código
                  </label>
                  <input
                    required
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="IMV-320"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-mono uppercase focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-sky-500 focus:outline-none"
                  >
                    <option value="LOCADO">Locado</option>
                    <option value="MANUTENCAO">Em Manutenção</option>
                    <option value="DISPONIVEL">Disponível</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Título da Unidade
                </label>
                <input
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Apartamento 604 · Ed. Jardins"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Endereço
                  </label>
                  <input
                    required
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua Haddock Lobo, 400"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Bairro / Cidade
                  </label>
                  <input
                    required
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Cerqueira César · SP"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Proprietário
                  </label>
                  <input
                    required
                    value={proprietario}
                    onChange={(e) => setProprietario(e.target.value)}
                    placeholder="Nome do proprietário"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Inquilino Atual
                  </label>
                  <input
                    value={inquilino}
                    onChange={(e) => setInquilino(e.target.value)}
                    placeholder="Opcional"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar Imóvel"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
