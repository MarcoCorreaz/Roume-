import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Lock, Mail, Play } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { RoumeLogo } from "@/components/brand/RoumeLogo";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, signInWithEmail, signInDemo } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoadingEmail(true);
    try {
      await signInWithEmail(email, password);
      toast.success("Acesso autorizado.");
      navigate("/dashboard");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (
        code.includes("invalid-credential") ||
        code.includes("wrong-password") ||
        code.includes("user-not-found")
      ) {
        setErrorMsg("E-mail ou senha incorretos.");
      } else if (code.includes("too-many-requests")) {
        setErrorMsg("Muitas tentativas seguidas. Aguarde alguns instantes.");
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Falha ao autenticar no Firebase."
        );
      }
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleDemo = async () => {
    setErrorMsg(null);
    setLoadingDemo(true);
    try {
      await signInDemo();
      toast.success("Workspace de demonstração pronto.");
      navigate("/dashboard");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Não foi possível iniciar a sessão de demonstração."
      );
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-4 py-12 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="flex justify-center mb-6">
          <Link to="/">
            <RoumeLogo size="lg" />
          </Link>
        </div>

        <div className="text-center mb-7">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Acessar Painel Operacional
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Entre com sua conta da agência ou explore em modo demonstração.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.18)]">
          {/* Quick Demo Access */}
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 mb-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-sky-900">
                  Avaliação Rápida (Professor / Convidado)
                </p>
                <p className="mt-1 text-xs text-sky-700 leading-relaxed">
                  Cria uma sessão autenticada no Firebase com imóveis, chamados e
                  regras reais no Firestore.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="mt-3.5 w-full"
              disabled={loadingDemo || loadingEmail}
              onClick={handleDemo}
            >
              <Play className="h-4 w-4" />
              {loadingDemo
                ? "Preparando workspace no Firestore..."
                : "Entrar em Modo Demonstração"}
            </Button>
          </div>

          <div className="relative flex items-center py-2 mb-5">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              ou acesse com sua conta
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                E-mail corporativo
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operacao@suaimobiliaria.com.br"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Senha
                </label>
                <Link
                  to="/recuperar-senha"
                  className="text-xs font-medium text-sky-600 hover:text-sky-700"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <Button
              type="submit"
              variant="ink"
              size="lg"
              className="w-full"
              disabled={loadingEmail || loadingDemo}
            >
              {loadingEmail ? "Autenticando..." : "Entrar com E-mail"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Não tem conta?</span>
            <Link
              to="/cadastro"
              className="font-semibold text-sky-600 hover:text-sky-700"
            >
              Criar conta gratuita
            </Link>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-900">
            ← Voltar à página inicial
          </Link>
          <span>•</span>
          <Link to="/abrir-chamado" className="hover:text-sky-600 font-medium">
            Portal do Morador
          </Link>
        </div>
      </div>
    </div>
  );
}
