import React, { Suspense } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PageTransition } from "@/components/effects/PageTransition";
import { RoumeLogo } from "@/components/brand/RoumeLogo";

const LandingPage = React.lazy(() => import("@/pages/LandingPage"));
const LoginPage = React.lazy(() => import("@/pages/LoginPage"));
const RegisterPage = React.lazy(() => import("@/pages/RegisterPage"));
const RecoverPasswordPage = React.lazy(
  () => import("@/pages/RecoverPasswordPage")
);
const ResidentPortalPage = React.lazy(
  () => import("@/pages/ResidentPortalPage")
);
const DashboardPage = React.lazy(() => import("@/pages/DashboardPage"));
const TicketsPage = React.lazy(() => import("@/pages/TicketsPage"));
const PropertiesPage = React.lazy(() => import("@/pages/PropertiesPage"));
const RulesPage = React.lazy(() => import("@/pages/RulesPage"));
const ReportsPage = React.lazy(() => import("@/pages/ReportsPage"));

function PageFallback() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-3">
      <RoumeLogo size="md" />
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  return (
    <PageTransition routeKey={location.pathname}>
      <Suspense fallback={<PageFallback />}>
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<RegisterPage />} />
          <Route path="/recuperar-senha" element={<RecoverPasswordPage />} />
          <Route path="/abrir-chamado" element={<ResidentPortalPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/chamados" element={<TicketsPage />} />
            <Route path="/imoveis" element={<PropertiesPage />} />
            <Route path="/regras" element={<RulesPage />} />
            <Route path="/relatorios" element={<ReportsPage />} />
          </Route>

          <Route path="*" element={<LandingPage />} />
        </Routes>
      </Suspense>
    </PageTransition>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </WorkspaceProvider>
    </AuthProvider>
  );
}
