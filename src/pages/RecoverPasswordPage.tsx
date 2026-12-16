import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { RoumeLogo } from "@/components/brand/RoumeLogo";
import { Button } from "@/components/ui/Button";

export default function RecoverPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
      toast.success("Instruções enviadas para o e-mail informado.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao solicitar redefinição."
      );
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

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          {sent ? (
            <div className="text-center space-y-4 py-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200 text-sky-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-semibold text-slate-900">
                Verifique sua caixa de entrada
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Enviamos um link de redefinição de senha para{" "}
                <strong className="text-slate-900">{email}</strong>.
              </p>
              <Link to="/login" className="block pt-2">
                <Button variant="primary" size="lg" className="w-full">
                  Voltar ao Login
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold text-slate-900">
                Recuperar senha
              </h1>
              <p className="mt-1 text-sm text-slate-600 mb-5">
                Informe o e-mail cadastrado no Firebase para receber o link de
                redefinição.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com.br"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "Enviando..." : "Enviar link de recuperação"}
                </Button>
              </form>
              <div className="mt-5 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar ao login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
