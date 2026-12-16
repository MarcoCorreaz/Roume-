import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { RoumeLogo } from "@/components/brand/RoumeLogo";
import { Button } from "@/components/ui/Button";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { registerWithEmail } = useAuth();
  const [name, setName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setErrorMsg("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      await registerWithEmail(name, agencyName, email, password);
      toast.success("Conta criada e workspace provisionado no Firestore.");
      navigate("/dashboard");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code.includes("email-already-in-use")) {
        setErrorMsg("Este e-mail já está cadastrado.");
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Erro ao criar conta."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="flex justify-center mb-6">
          <Link to="/">
            <RoumeLogo size="lg" />
          </Link>
        </div>

        <div className="text-center mb-7">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Criar Workspace da Imobiliária
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Configure sua operação de manutenção em menos de um minuto.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Seu nome
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ana Paula Martins"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nome da imobiliária / operação
              </label>
              <div className="relative">
                <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="Horizonte Gestão Imobiliária"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                E-mail
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contato@horizonte.com.br"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Senha (mínimo 6 caracteres)
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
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
              variant="primary"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Criando workspace..." : "Criar Conta"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Já possui cadastro?{" "}
            <Link
              to="/login"
              className="font-semibold text-sky-600 hover:text-sky-700"
            >
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
