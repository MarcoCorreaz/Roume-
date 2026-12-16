import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  GitBranch,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Webhook,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { RoumeLogo } from "@/components/brand/RoumeLogo";
import { Button, buttonVariants } from "@/components/ui/Button";
import { SpotlightCard } from "@/components/effects/SpotlightCard";
import { TextRotate } from "@/components/effects/TextRotate";
import { ShineButton } from "@/components/effects/ShineButton";
import { NumberFlow } from "@/components/effects/NumberFlow";
import { FAQAccordion } from "@/components/effects/FAQAccordion";

const FLOW_STEPS = [
  {
    step: "01",
    title: "Recebimento Estruturado",
    desc: "O morador envia a descrição, categoria e foto pelo portal ou canal integrado sem planilhas paralelas.",
  },
  {
    step: "02",
    title: "Triagem Inteligente",
    desc: "O motor interpreta o relato, estima o custo paramétrico e classifica a responsabilidade pela Lei do Inquilinato.",
  },
  {
    step: "03",
    title: "Decisão por Regra",
    desc: "Orçamentos dentro do teto configurado são despachados na hora; casos críticos ou acima do limite aguardam aprovação.",
  },
  {
    step: "04",
    title: "Acompanhamento & Auditoria",
    desc: "A agência acompanha cada atendimento em linha do tempo única, registra notas e mantém trilha de auditoria.",
  },
];

const AUDIENCE_TABS = [
  {
    id: "imobiliarias",
    label: "Imobiliárias",
    headline: "Centralize dezenas de carteiras em uma única fila decisória.",
    points: [
      "Elimine aprovações perdidas em grupos de mensagens e planilhas.",
      "Reduza o tempo médio de resposta entre abertura e despacho técnico.",
      "Padronize a régua financeira de toda a equipe de atendimento.",
    ],
  },
  {
    id: "locacao",
    label: "Gestoras de Locação",
    headline: "Separe responsabilidade de inquilino, proprietário e condomínio com clareza.",
    points: [
      "Parecer fundamentado com referência à Lei do Inquilinato (Lei 8.245/91).",
      "Evidências fotográficas anexadas diretamente à linha do tempo do imóvel.",
      "Registro do custo final apurado para repasse financeiro sem ruído.",
    ],
  },
  {
    id: "proprietarios",
    label: "Proprietários",
    headline: "Previsibilidade de orçamento antes da intervenção começar.",
    points: [
      "Manutenções pequenas seguem dentro do limite combinado em contrato.",
      "Intervenções estruturais ou de maior valor ficam retidas para anuência.",
      "Histórico organizado por código de imóvel e categoria técnica.",
    ],
  },
  {
    id: "moradores",
    label: "Moradores",
    headline: "Abertura guiada em menos de um minuto, com foto e retorno claro.",
    points: [
      "Formulário simples com seleção do imóvel e envio direto de imagem.",
      "Classificação imediata de urgência para casos críticos como gás ou elétrica.",
      "Código de protocolo único para acompanhar cada atualização.",
    ],
  },
];

const FAQ_ITEMS = [
  {
    question: "Como funciona a regra de pré-aprovação automática?",
    answer:
      "A agência define um limite financeiro vigente (por padrão R$ 250,00). Todo chamado cujo orçamento estimado seja menor ou igual ao limite — e não envolva bloqueio estrutural ou condominial — recebe status APROVADO_SISTEMA imediatamente. Os demais ficam em AGUARDANDO_APROVACAO para decisão do operador.",
  },
  {
    question: "Os dados e alterações ficam salvos em tempo real?",
    answer:
      "Sim. A aplicação é integrada ao Firebase Authentication e Cloud Firestore em tempo real. Qualquer abertura de chamado, alteração de limite ou aprovação manual atualiza o painel instantaneamente e grava um registro na trilha de auditoria.",
  },
  {
    question: "Como posso testar sem criar uma conta?",
    answer:
      "Na tela de acesso (/login), basta clicar em 'Entrar em Modo Demonstração'. Você entra em um workspace isolado no Firestore já populado com imóveis, chamados reais de exemplo e histórico pronto para testar todas as regras.",
  },
  {
    question: "A Roume pode se conectar a automações externas como n8n ou WhatsApp?",
    answer:
      "Sim. O modelo de dados e o contrato JSON na aba 'Regras & Limite' foram estruturados para receber chamados de canais externos e orquestradores como n8n mantendo compatibilidade direta de campos e status.",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeAudience, setActiveAudience] = useState(AUDIENCE_TABS[0].id);
  const [simLimit, setSimLimit] = useState(250);
  const [simCase, setSimCase] = useState<"low" | "high">("low");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentAudience =
    AUDIENCE_TABS.find((t) => t.id === activeAudience) || AUDIENCE_TABS[0];

  const simCost = simCase === "low" ? 180 : 1240;
  const simApproved = simCost <= simLimit && simCase === "low";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 overflow-x-clip">
      {/* Subtle Architectural Grid Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#CBD5E1 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Floating Glass Header */}
      <div className="fixed top-0 inset-x-0 z-40 flex justify-center pt-4 px-4 pointer-events-none">
        <header
          className={cn(
            "pointer-events-auto flex items-center justify-between transition-all duration-300 rounded-full",
            scrolled
              ? "w-full max-w-4xl bg-white/90 backdrop-blur-xl border border-slate-200/90 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.12)] py-2.5 px-5"
              : "w-full max-w-6xl bg-white/70 backdrop-blur-md border border-slate-200/60 py-3 px-6"
          )}
        >
          <Link to="/">
            <RoumeLogo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#fluxo" className="hover:text-sky-600 transition-colors">
              Fluxo
            </a>
            <a
              href="#recursos"
              className="hover:text-sky-600 transition-colors"
            >
              Recursos
            </a>
            <Link
              to="/abrir-chamado"
              className="hover:text-sky-600 transition-colors"
            >
              Portal do Morador
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 transition-colors"
            >
              Entrar
            </Link>
            <Link
              to="/login"
              className={cn(
                buttonVariants({ variant: "primary", size: "sm", shape: "pill" })
              )}
            >
              Acessar Painel
            </Link>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 lg:pt-40 lg:pb-28 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-medium text-sky-700 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
              Plataforma de Triagem e Gestão Predial
            </div>

            <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-slate-900 leading-[1.06]">
              Manutenção imobiliária,
              <br />
              no seu{" "}
              <TextRotate
                words={["controle.", "limite.", "padrão.", "ritmo."]}
                className="font-display italic text-sky-600 font-medium pr-2"
              />
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              A Roume recebe solicitações de moradores, estima o custo técnico,
              classifica a responsabilidade e aplica regras financeiras claras
              para que sua agência aprove apenas o que exige decisão humana.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link to="/login">
                <ShineButton
                  className={cn(
                    buttonVariants({
                      variant: "primary",
                      size: "xl",
                      shape: "pill",
                    })
                  )}
                >
                  Acessar Painel Operacional
                  <ArrowRight className="h-4 w-4" />
                </ShineButton>
              </Link>

              <Link
                to="/abrir-chamado"
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    size: "xl",
                    shape: "pill",
                  })
                )}
              >
                Abrir Chamado de Teste
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                Integrado ao Cloud Firestore
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                Acesso Demo Instantâneo
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                Trilha de Auditoria em Tempo Real
              </span>
            </div>
          </motion.div>

          {/* Interactive Signature Triage Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_20px_50px_-24px_rgba(14,165,233,0.22)]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-600">
                    Simulador da Regra
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                    Motor de Decisão Financeira
                  </h3>
                </div>
                <span className="font-mono text-xs rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-sky-700 font-semibold tabular-nums">
                  Teto: {formatCurrency(simLimit)}
                </span>
              </div>

              {/* Case Switcher */}
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSimCase("low")}
                  className={cn(
                    "rounded-lg py-2 px-3 text-xs font-medium transition-all cursor-pointer",
                    simCase === "low"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  Torneira · IMV-004
                </button>
                <button
                  type="button"
                  onClick={() => setSimCase("high")}
                  className={cn(
                    "rounded-lg py-2 px-3 text-xs font-medium transition-all cursor-pointer",
                    simCase === "high"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  Infiltração · IMV-089
                </button>
              </div>

              {/* Threshold Slider */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-500">
                    Ajustar limite pré-aprovado
                  </span>
                  <span className="font-mono font-medium text-slate-700 tabular-nums">
                    {formatCurrency(simLimit)}
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={500}
                  step={50}
                  value={simLimit}
                  onChange={(e) => setSimLimit(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              {/* Simulated Ticket Output */}
              <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-600">
                    {simCase === "low" ? "CHM-2026-041" : "CHM-2026-040"}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      simApproved
                        ? "bg-sky-50 text-sky-700 border-sky-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        simApproved ? "bg-sky-500" : "bg-amber-500"
                      )}
                    />
                    {simApproved ? "APROVADO_SISTEMA" : "AGUARDANDO_APROVACAO"}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {simCase === "low"
                    ? "Desgaste de vedação na torneira do banheiro da suíte. Troca rápida de reparo cerâmico."
                    : "Infiltração no teto da sala proveniente da unidade superior com risco no ponto de luz."}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-xs">
                  <span className="text-slate-500">
                    Estimativa:{" "}
                    <strong className="text-slate-900 tabular-nums">
                      {formatCurrency(simCost)}
                    </strong>
                  </span>
                  <span className="font-medium text-sky-700">
                    {simCase === "low" ? "Proprietário" : "Condomínio"}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4-Stage Operational Flow */}
      <section
        id="fluxo"
        className="relative z-10 py-20 px-6 border-t border-slate-200/80 bg-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-600">
              Fluxo Operacional
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              Quatro etapas da abertura ao despacho.
            </h2>
            <p className="mt-3 text-slate-600 text-base">
              Cada solicitação percorre um processo rastreável que reduz
              gargalos operacionais sem abrir mão do controle financeiro.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 font-mono text-xs font-semibold text-sky-700">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Capabilities */}
      <section
        id="recursos"
        className="relative z-10 py-20 px-6 border-t border-slate-200/80"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-600">
              Arquitetura &amp; Recursos
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              Construído para operações reais de locação.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <SpotlightCard className="md:col-span-2 flex flex-col justify-between min-h-[230px]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-slate-900">
                  Regra Financeira Dinâmica no Firestore
                </h3>
                <p className="mt-2 text-sm text-slate-600 max-w-xl leading-relaxed">
                  Ajuste o limite pré-aprovado em R$ e ative travas de segurança
                  para ocorrências estruturais ou condominiais. As novas
                  triagens obedecem à regra no mesmo segundo.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between min-h-[230px]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-slate-900">
                  Lei do Inquilinato
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Classificação automática entre encargo do proprietário,
                  inquilino ou condomínio com justificativa técnica.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between min-h-[220px]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-slate-900">
                  Linha do Tempo &amp; Evidências
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Foto do morador, parecer técnico, comparação orçamentária e
                  anotações da equipe em um único painel lateral.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between min-h-[220px]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-slate-900">
                  Carteira de Imóveis
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Visão consolidada por código de unidade, proprietário,
                  inquilino ativo e histórico de custos de manutenção.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between min-h-[220px]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                <Webhook className="h-5 w-5" />
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-slate-900">
                  Contrato Pronto para n8n
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Esquema estável preparado para automações de entrada via
                  WhatsApp, e-mail ou webhooks externos.
                </p>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Audience Selector */}
      <section className="relative z-10 py-20 px-6 border-t border-slate-200/80 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-600">
              Quem Atendemos
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              Clareza para toda a cadeia imobiliária
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {AUDIENCE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveAudience(tab.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer border",
                  activeAudience === tab.id
                    ? "bg-sky-500 text-white border-sky-500 shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:border-sky-200 hover:text-slate-900"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-8 sm:p-10">
            <h3 className="text-xl sm:text-2xl font-semibold text-slate-900">
              {currentAudience.headline}
            </h3>
            <ul className="mt-6 grid sm:grid-cols-3 gap-4">
              {currentAudience.points.map((pt, i) => (
                <li
                  key={i}
                  className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 leading-relaxed flex items-start gap-2.5"
                >
                  <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Key Operational Metrics */}
      <section className="relative z-10 py-16 px-6 border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-3xl sm:text-4xl font-semibold text-slate-900 tabular-nums">
              <NumberFlow value={250} prefix="R$ " />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Limite padrão de pré-aprovação
            </p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-semibold text-sky-600 tabular-nums">
              <NumberFlow value={4} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Etapas da triagem à execução
            </p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-semibold text-slate-900 tabular-nums">
              <NumberFlow value={68} suffix="%" />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Potencial de despacho automático
            </p>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-semibold text-slate-900 tabular-nums">
              <NumberFlow value={100} suffix="%" />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Auditável no Cloud Firestore
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative z-10 py-20 px-6 border-t border-slate-200/80 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mb-8">
            Perguntas frequentes
          </h2>
          <FAQAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* Final CTA & Footer */}
      <footer className="relative z-10 border-t border-slate-200 bg-[#F8FAFC] py-14 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <RoumeLogo size="md" showSubtitle />
            <p className="mt-3 text-xs text-slate-500 max-w-md">
              Projeto Integrador · Plataforma de triagem e gestão de manutenção
              imobiliária com Firebase Auth, Cloud Firestore e Firebase Hosting.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/abrir-chamado">
              <Button variant="outline" size="md">
                Portal do Morador
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="primary" size="md">
                Entrar no Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
