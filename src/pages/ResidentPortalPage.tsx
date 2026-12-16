import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { createTicket } from "@/lib/firestoreService";
import { formatCurrency } from "@/lib/utils";
import type { Ticket } from "@/types/roume";
import { RoumeLogo } from "@/components/brand/RoumeLogo";
import { Button } from "@/components/ui/Button";
import {
  ResponsibilityBadge,
  StatusBadge,
} from "@/components/ui/StatusBadge";
import { TicketComposer } from "@/components/tickets/TicketComposer";

export default function ResidentPortalPage() {
  const navigate = useNavigate();
  const { user, displayName, signInDemo } = useAuth();
  const { properties, config } = useWorkspace();
  const [receipt, setReceipt] = useState<{
    codigo: string;
    payload: Omit<Ticket, "id" | "created_at" | "updated_at">;
    ruleReason: string;
  } | null>(null);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <RoumeLogo size="sm" showSubtitle />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs font-medium text-slate-500 hover:text-slate-900 hidden sm:inline-flex items-center gap-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Início
            </Link>
            <Link to={user ? "/dashboard" : "/login"}>
              <Button variant="soft" size="sm">
                {user ? "Ir para o Painel" : "Acesso Agência"}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {receipt ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200 text-sky-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="font-mono text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-md">
                  {receipt.codigo}
                </span>
                <h1 className="mt-2 text-2xl font-semibold text-slate-900">
                  Chamado registrado e triado
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Os dados foram gravados no Cloud Firestore e já estão visíveis
                  no painel operacional da agência.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-800 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  Resultado da Triagem
                </span>
                <div className="flex items-center gap-2">
                  <ResponsibilityBadge party={receipt.payload.responsabilidade} />
                  <StatusBadge status={receipt.payload.status} />
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {receipt.payload.parecer_ia}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-white border border-slate-200 p-3">
                  <span className="text-[11px] text-slate-500 block">Imóvel</span>
                  <span className="text-sm font-semibold text-slate-900 font-mono">
                    {receipt.payload.imovel_id}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3">
                  <span className="text-[11px] text-slate-500 block">
                    Orçamento Estimado
                  </span>
                  <span className="text-sm font-semibold text-sky-700 tabular-nums">
                    {formatCurrency(receipt.payload.orcamento_ia)}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3 col-span-2 sm:col-span-1">
                  <span className="text-[11px] text-slate-500 block">
                    Prestador Indicado
                  </span>
                  <span className="text-xs font-semibold text-slate-800">
                    {receipt.payload.prestador_sugerido}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 pt-1">{receipt.ruleReason}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => setReceipt(null)}
              >
                Abrir Outro Chamado
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate("/dashboard")}
              >
                Acompanhar no Painel Operacional
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-sky-600">
                Portal do Morador &amp; Solicitações
              </span>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                Abrir Chamado de Manutenção
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Descreva o problema no imóvel. O sistema estima o custo, define a
                responsabilidade e aplica a regra de pré-aprovação automaticamente.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <TicketComposer
                properties={properties}
                config={config}
                onSubmitTicket={async (payload) => {
                  const activeUser = user ?? (await signInDemo());
                  return createTicket(
                    activeUser.uid,
                    payload,
                    user ? displayName : payload.morador_nome
                  );
                }}
                onCreated={(res) => {
                  setReceipt({
                    codigo: res.codigo,
                    payload: res.payload,
                    ruleReason: res.ruleReason,
                  });
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
