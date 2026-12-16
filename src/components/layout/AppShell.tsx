import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Plus,
  SlidersHorizontal,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { RoumeLogo } from "@/components/brand/RoumeLogo";
import { Button } from "@/components/ui/Button";

const NAV_ITEMS = [
  { label: "Painel Geral", path: "/dashboard", icon: LayoutDashboard },
  { label: "Chamados", path: "/chamados", icon: ClipboardList },
  { label: "Imóveis", path: "/imoveis", icon: Building2 },
  { label: "Regras & Limite", path: "/regras", icon: SlidersHorizontal },
  { label: "Relatórios", path: "/relatorios", icon: BarChart3 },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { displayName, email, isDemo, logout } = useAuth();
  const { tickets, syncError } = useWorkspace();

  const pendingCount = tickets.filter(
    (t) => t.status === "AGUARDANDO_APROVACAO"
  ).length;

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Sessão encerrada.");
      navigate("/login");
    } catch {
      toast.error("Erro ao encerrar sessão.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200/80 bg-white z-30">
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100">
          <Link to="/" className="hover:opacity-85 transition-opacity">
            <RoumeLogo size="sm" showSubtitle />
          </Link>
        </div>

        <div className="p-4">
          <Link to="/abrir-chamado">
            <Button
              variant="primary"
              size="md"
              className="w-full justify-center"
            >
              <Plus className="h-4 w-4" />
              Abrir Chamado
            </Button>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-sky-50 text-sky-700 border border-sky-200/80"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-sky-600" : "text-slate-400"
                    )}
                  />
                  {item.label}
                </span>
                {item.path === "/chamados" && pendingCount > 0 && (
                  <span className="inline-flex items-center justify-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-100">
            <Link
              to="/"
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
            >
              <span>Página Pública</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2.5">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 truncate">
                {displayName}
              </span>
              {isDemo && (
                <span className="shrink-0 rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                  DEMO
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 truncate">{email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur px-4">
        <Link to="/">
          <RoumeLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/abrir-chamado">
            <Button size="sm" variant="soft">
              <Plus className="h-3.5 w-3.5" />
              Chamado
            </Button>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-rose-600"
            aria-label="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 pb-20 md:pb-0">
        <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-sm sticky top-14 md:top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 truncate">
                  {title}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-pulse" />
                  Firebase Sync
                </span>
              </div>
              {subtitle && (
                <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && <div className="flex items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        {syncError && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              Aviso de sincronização Firestore: {syncError}
            </div>
          </div>
        )}

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur flex items-center justify-around py-2 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-medium",
                active ? "text-sky-600" : "text-slate-500"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
