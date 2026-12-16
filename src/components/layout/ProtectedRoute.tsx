import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { RoumeLogo } from "@/components/brand/RoumeLogo";

export function ProtectedRoute() {
  const { user, loading, workspaceReady } = useAuth();
  const location = useLocation();

  if (loading || (user && !workspaceReady)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-4">
        <RoumeLogo size="lg" />
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          Sincronizando workspace operacional...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
