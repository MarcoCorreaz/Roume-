import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Webhook,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import {
  resetDemoWorkspace,
  updateSystemConfig,
} from "@/lib/firestoreService";
import { analyzeMaintenanceTicket } from "@/lib/triageEngine";
import { formatCurrency } from "@/lib/utils";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import {
  ResponsibilityBadge,
  StatusBadge,
} from "@/components/ui/StatusBadge";

const WEBHOOK_CONTRACT = `{
  "imovel_id": "IMV-004",
  "morador_nome": "Mariana Duarte",
  "categoria": "Hidráulica",
  "descricao_problema": "Torneira do banheiro vazando pela base.",
  "parecer_ia": "Desgaste de vedação cerâmica. Estimativa R$ 180,00.",
  "orcamento_ia": 180,
  "responsabilidade": "PROPRIETARIO",
  "url_foto": "https://cdn.exemplo.com/evidencia.jpg",
  "status": "APROVADO_SISTEMA"
}`;

export default function RulesPage() {
  const { user, displayName, email } = useAuth();
  const { config } = useWorkspace();

  const [limite, setLimite] = useState(String(config.limite_aprovacao));
  const [bloquearEstrutural, setBloquearEstrutural] = useState(
    config.bloquear_estrutural
  );
  const [bloquearCondominio, setBloquearCondominio] = useState(
    config.bloquear_condominio
  );
  const [slaCritica, setSlaCritica] = useState(String(config.sla_critica_horas));
  const [slaAlta, setSlaAlta] = useState(String(config.sla_alta_horas));
  const [slaMedia, setSlaMedia] = useState(String(config.sla_media_horas));
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Simulator state
  const [simDesc, setSimDesc] = useState(
    "A fechadura da porta de entrada está travando e impedindo o fechamento."
  );

  useEffect(() => {
    setLimite(String(config.limite_aprovacao));
    setBloquearEstrutural(config.bloquear_estrutural);
    setBloquearCondominio(config.bloquear_condominio);
    setSlaCritica(String(config.sla_critica_horas));
    setSlaAlta(String(config.sla_alta_horas));
    setSlaMedia(String(config.sla_media_horas));
  }, [config]);

  const draftConfig = useMemo(
    () => ({
      ...config,
      limite_aprovacao: Number(limite) || 0,
      bloquear_estrutural: bloquearEstrutural,
      bloquear_condominio: bloquearCondominio,
      sla_critica_horas: Number(slaCritica) || 4,
      sla_alta_horas: Number(slaAlta) || 12,
      sla_media_horas: Number(slaMedia) || 48,
    }),
    [
      config,
      limite,
      bloquearEstrutural,
      bloquearCondominio,
      slaCritica,
      slaAlta,
      slaMedia,
    ]
  );

  const simResult = useMemo(() => {
    if (simDesc.trim().length < 5) return null;
    return analyzeMaintenanceTicket(
      { descricao_problema: simDesc, hasPhoto: true },
      draftConfig
    );
  }, [simDesc, draftConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await updateSystemConfig(
        user.uid,
        {
          limite_aprovacao: Math.max(0, Number(limite) || 0),
          bloquear_estrutural: bloquearEstrutural,
          bloquear_condominio: bloquearCondominio,
          sla_critica_horas: Math.min(168, Math.max(1, Number(slaCritica) || 4)),
          sla_alta_horas: Math.min(168, Math.max(1, Number(slaAlta) || 12)),
          sla_media_horas: Math.min(336, Math.max(1, Number(slaMedia) || 48)),
        },
        config,
        displayName
      );
      toast.success("Regras operacionais salvas no Firestore.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao salvar configurações."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    if (!user) return;
    setResetting(true);
    try {
      await resetDemoWorkspace(user.uid, email || displayName);
      toast.success("Base de demonstração restaurada.");
    } catch {
      toast.error("Não foi possível restaurar a base.");
    } finally {
      setResetting(false);
    }
  };

  const handleCopyContract = async () => {
    await navigator.clipboard.writeText(WEBHOOK_CONTRACT);
    setCopied(true);
    toast.success("Contrato JSON copiado.");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell
      title="Regras de Negócio & Automação"
      subtitle="Configure tetos financeiros, travas de segurança, SLA e contrato de integração."
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Rules Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 surface-card p-6 space-y-6"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Política de Despacho Automático
              </h2>
              <p className="text-xs text-slate-500">
                Parâmetros sincronizados em `workspaces/config/system`
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Limite Pré-Aprovado (R$)
              </label>
              <input
                type="number"
                min={0}
                max={100000}
                step="0.01"
                value={limite}
                onChange={(e) => setLimite(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none tabular-nums"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Valor padrão recomendado: R$ 250,00
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1.5">
                  SLA Crítica (h)
                </label>
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={slaCritica}
                  onChange={(e) => setSlaCritica(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-sm text-center font-medium tabular-nums focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1.5">
                  SLA Alta (h)
                </label>
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={slaAlta}
                  onChange={(e) => setSlaAlta(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-sm text-center font-medium tabular-nums focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1.5">
                  SLA Média (h)
                </label>
                <input
                  type="number"
                  min={1}
                  max={336}
                  value={slaMedia}
                  onChange={(e) => setSlaMedia(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-sm text-center font-medium tabular-nums focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Governance Toggles */}
          <div className="space-y-3">
            <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 cursor-pointer">
              <div>
                <span className="text-sm font-medium text-slate-900 block">
                  Reter chamados estruturais e de urgência crítica
                </span>
                <span className="text-xs text-slate-500">
                  Mesmo que o orçamento esteja abaixo do limite, exige validação
                  humana antes do despacho.
                </span>
              </div>
              <input
                type="checkbox"
                checked={bloquearEstrutural}
                onChange={(e) => setBloquearEstrutural(e.target.checked)}
                className="mt-1 h-4 w-4 accent-sky-600 cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 cursor-pointer">
              <div>
                <span className="text-sm font-medium text-slate-900 block">
                  Reter chamados de responsabilidade do Condomínio
                </span>
                <span className="text-xs text-slate-500">
                  Encaminha casos de área comum ou prumada para alinhamento
                  prévio com a administração predial.
                </span>
              </div>
              <input
                type="checkbox"
                checked={bloquearCondominio}
                onChange={(e) => setBloquearCondominio(e.target.checked)}
                className="mt-1 h-4 w-4 accent-sky-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={resetting}
              onClick={handleResetDemo}
            >
              <RotateCcw className="h-4 w-4" />
              {resetting ? "Restaurando..." : "Restaurar Dados de Demonstração"}
            </Button>

            <Button type="submit" variant="primary" size="md" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Salvando..." : "Salvar Regras no Firestore"}
            </Button>
          </div>
        </form>

        {/* Right Column: Live Simulator + Webhook Contract */}
        <div className="space-y-6">
          <div className="surface-card p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700">
              <ShieldCheck className="h-4 w-4" />
              Simulador Instantâneo
            </div>
            <textarea
              rows={3}
              value={simDesc}
              onChange={(e) => setSimDesc(e.target.value)}
              placeholder="Digite um relato para simular a regra acima..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
            {simResult && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <ResponsibilityBadge party={simResult.responsabilidade} />
                  <StatusBadge status={simResult.status} showCode />
                </div>
                <div className="text-xs text-slate-700 tabular-nums">
                  Estimativa:{" "}
                  <strong className="text-slate-900">
                    {formatCurrency(simResult.orcamento_ia)}
                  </strong>{" "}
                  vs. teto {formatCurrency(draftConfig.limite_aprovacao)}
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {simResult.ruleReason}
                </p>
              </div>
            )}
          </div>

          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <Webhook className="h-4 w-4 text-sky-600" />
                Contrato n8n / Webhook
              </span>
              <button
                type="button"
                onClick={handleCopyContract}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copied ? "Copiado" : "Copiar"}
              </button>
            </div>
            <pre className="rounded-xl bg-slate-900 text-sky-100 p-3.5 text-[11px] font-mono overflow-x-auto leading-relaxed">
              {WEBHOOK_CONTRACT}
            </pre>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
