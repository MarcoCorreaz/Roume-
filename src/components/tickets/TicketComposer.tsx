import React, { useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  FileText,
  ShieldAlert,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { analyzeMaintenanceTicket } from "@/lib/triageEngine";
import { compressImageFile, formatCurrency, cn } from "@/lib/utils";
import type {
  PropertyUnit,
  SystemConfig,
  Ticket,
  TicketCategory,
  UrgencyLevel,
} from "@/types/roume";
import { Button } from "@/components/ui/Button";
import {
  ResponsibilityBadge,
  StatusBadge,
} from "@/components/ui/StatusBadge";

const CATEGORIES: TicketCategory[] = [
  "Hidráulica",
  "Elétrica",
  "Estrutural",
  "Serralheria",
  "Climatização",
  "Gás & Aquecedor",
  "Acabamento",
  "Melhoria",
  "Outros",
];

const URGENCIES: { value: UrgencyLevel; label: string }[] = [
  { value: "BAIXA", label: "Baixa" },
  { value: "MEDIA", label: "Média" },
  { value: "ALTA", label: "Alta" },
  { value: "CRITICA", label: "Crítica" },
];

const PRESET_EXAMPLES = [
  {
    label: "Torneira vazando (Auto)",
    imovel: "IMV-004",
    categoria: "Hidráulica" as TicketCategory,
    urgencia: "MEDIA" as UrgencyLevel,
    descricao:
      "A torneira da pia da cozinha está pingando sem parar pelo registro e precisa de troca de vedação.",
    foto: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=900",
  },
  {
    label: "Infiltração no teto (Aprovação)",
    imovel: "IMV-089",
    categoria: "Estrutural" as TicketCategory,
    urgencia: "ALTA" as UrgencyLevel,
    descricao:
      "Surgiu uma infiltração no teto do banheiro social com mancha de umidade vindo do apartamento de cima.",
    foto: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=900",
  },
  {
    label: "Curto no quadro (Crítico)",
    imovel: "IMV-112",
    categoria: "Elétrica" as TicketCategory,
    urgencia: "CRITICA" as UrgencyLevel,
    descricao:
      "O disjuntor do chuveiro está desarmando com cheiro de queimado no quadro elétrico.",
    foto: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=900",
  },
];

interface TicketComposerProps {
  properties: PropertyUnit[];
  config: SystemConfig;
  defaultEmail?: string;
  defaultName?: string;
  onSubmitTicket: (
    payload: Omit<Ticket, "id" | "created_at" | "updated_at">
  ) => Promise<{ id: string; codigo: string }>;
  onCreated?: (result: {
    id: string;
    codigo: string;
    payload: Omit<Ticket, "id" | "created_at" | "updated_at">;
    ruleReason: string;
  }) => void;
}

export function TicketComposer({
  properties,
  config,
  defaultEmail = "",
  defaultName = "",
  onSubmitTicket,
  onCreated,
}: TicketComposerProps) {
  const [imovelId, setImovelId] = useState(
    properties[0]?.codigo || "IMV-004"
  );
  const [moradorNome, setMoradorNome] = useState(defaultName || "Mariana Duarte");
  const [moradorEmail, setMoradorEmail] = useState(
    defaultEmail || "mariana.duarte@exemplo.com"
  );
  const [categoria, setCategoria] = useState<TicketCategory>("Hidráulica");
  const [urgencia, setUrgencia] = useState<UrgencyLevel>("MEDIA");
  const [descricao, setDescricao] = useState("");
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.codigo === imovelId),
    [properties, imovelId]
  );

  const liveTriage = useMemo(() => {
    if (descricao.trim().length < 5) return null;
    return analyzeMaintenanceTicket(
      {
        descricao_problema: descricao,
        categoria,
        urgencia,
        hasPhoto: Boolean(photoData),
      },
      config
    );
  }, [descricao, categoria, urgencia, photoData, config]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhotoData(compressed);
      toast.success("Foto anexada e otimizada.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao processar foto."
      );
    }
  };

  const applyPreset = (preset: (typeof PRESET_EXAMPLES)[number]) => {
    setImovelId(preset.imovel);
    setCategoria(preset.categoria);
    setUrgencia(preset.urgencia);
    setDescricao(preset.descricao);
    setPhotoData(preset.foto);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (descricao.trim().length < 8) {
      toast.error("Descreva o problema com pelo menos 8 caracteres.");
      return;
    }

    setSubmitting(true);
    try {
      const triage = analyzeMaintenanceTicket(
        {
          descricao_problema: descricao.trim(),
          categoria,
          urgencia,
          hasPhoto: Boolean(photoData),
        },
        config
      );

      const codigo = `CHM-${new Date().getFullYear()}-${String(
        Math.floor(100 + Math.random() * 899)
      )}`;

      const payload: Omit<Ticket, "id" | "created_at" | "updated_at"> = {
        codigo,
        imovel_id: imovelId.trim().toUpperCase(),
        imovel_nome: selectedProperty?.titulo || `Imóvel ${imovelId}`,
        morador_nome: moradorNome.trim() || "Morador",
        morador_email: moradorEmail.trim(),
        categoria: triage.categoria,
        urgencia: triage.urgencia,
        responsabilidade: triage.responsabilidade,
        descricao_problema: descricao.trim(),
        parecer_ia: triage.parecer_ia,
        orcamento_ia: triage.orcamento_ia,
        limite_no_momento: config.limite_aprovacao,
        url_foto: photoData,
        status: triage.status,
        prestador_sugerido: triage.prestador_sugerido,
        custo_final: null,
        observacoes: [
          {
            id: `n-${Date.now()}`,
            autor: "Motor de Triagem Roume",
            texto: triage.ruleReason,
            tipo: "SISTEMA",
            created_at: new Date().toISOString(),
          },
        ],
      };

      const res = await onSubmitTicket(payload);
      toast.success(`Chamado ${res.codigo} registrado e triado.`);
      onCreated?.({
        id: res.id,
        codigo: res.codigo,
        payload,
        ruleReason: triage.ruleReason,
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Falha ao abrir chamado."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Quick Fill Presets */}
      <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 block mb-2">
          Cenários rápidos para teste
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESET_EXAMPLES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Imóvel
          </label>
          {properties.length > 0 ? (
            <select
              value={imovelId}
              onChange={(e) => {
                const code = e.target.value;
                setImovelId(code);
                const found = properties.find((p) => p.codigo === code);
                if (found?.inquilino) setMoradorNome(found.inquilino);
                if (found?.email_inquilino) setMoradorEmail(found.email_inquilino);
              }}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.codigo}>
                  {p.codigo} — {p.titulo}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              required
              value={imovelId}
              onChange={(e) => setImovelId(e.target.value)}
              placeholder="IMV-004"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Nome do Morador / Solicitante
          </label>
          <input
            type="text"
            required
            value={moradorNome}
            onChange={(e) => setMoradorNome(e.target.value)}
            placeholder="Ex: Mariana Duarte"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Categoria
          </label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as TicketCategory)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Urgência Percebida
          </label>
          <select
            value={urgencia}
            onChange={(e) => setUrgencia(e.target.value as UrgencyLevel)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          >
            {URGENCIES.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1.5">
          Descrição do Problema
        </label>
        <textarea
          required
          rows={3}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descreva o que aconteceu, em qual cômodo está localizado e se há vazamento, risco elétrico ou bloqueio de acesso..."
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
        />
      </div>

      {/* Photo Upload */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1.5">
          Evidência Fotográfica (opcional)
        </label>
        {photoData ? (
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={photoData}
              alt="Prévia da evidência"
              className="h-44 w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setPhotoData(null)}
              className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow hover:bg-white cursor-pointer"
              aria-label="Remover foto"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center hover:border-sky-300 hover:bg-sky-50/30 transition-colors">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-sky-600">
              <Camera className="h-4 w-4" />
            </div>
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-sky-700">Enviar foto</span> ou
              arrastar imagem do problema
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* Live Triage Preview */}
      {liveTriage && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-800">
              <FileText className="h-3.5 w-3.5" />
              Prévia da Triagem Automática
            </span>
            <div className="flex items-center gap-2">
              <ResponsibilityBadge party={liveTriage.responsabilidade} />
              <StatusBadge status={liveTriage.status} />
            </div>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-slate-700">
            <span>
              Estimativa:{" "}
              <strong className="font-semibold text-slate-900 tabular-nums">
                {formatCurrency(liveTriage.orcamento_ia)}
              </strong>{" "}
              <span className="text-slate-500">
                (Limite vigente: {formatCurrency(config.limite_aprovacao)})
              </span>
            </span>
            <span className="text-slate-600">
              Prestador: <strong>{liveTriage.prestador_sugerido}</strong>
            </span>
          </div>

          <p className="text-xs text-slate-600 flex items-start gap-1.5">
            {liveTriage.status === "APROVADO_SISTEMA" ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <span>{liveTriage.ruleReason}</span>
          </p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-1">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full sm:w-auto"
        >
          <Upload className="h-4 w-4" />
          {submitting
            ? "Analisando e gravando no Firebase..."
            : "Enviar para Triagem Roume"}
        </Button>
      </div>
    </form>
  );
}
