import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  subscribeAuditLogs,
  subscribeProperties,
  subscribeSystemConfig,
  subscribeTickets,
} from "@/lib/firestoreService";
import { INITIAL_CONFIG } from "@/lib/seedData";
import type {
  AuditLogEntry,
  PropertyUnit,
  SystemConfig,
  Ticket,
} from "@/types/roume";

interface WorkspaceContextValue {
  tickets: Ticket[];
  properties: PropertyUnit[];
  config: SystemConfig;
  auditLogs: AuditLogEntry[];
  loadingData: boolean;
  syncError: string | null;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined
);

export function WorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, workspaceReady } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [properties, setProperties] = useState<PropertyUnit[]>([]);
  const [config, setConfig] = useState<SystemConfig>(INITIAL_CONFIG);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !workspaceReady) {
      setTickets([]);
      setProperties([]);
      setAuditLogs([]);
      setLoadingData(Boolean(user));
      return;
    }

    setLoadingData(true);
    setSyncError(null);

    let loadedTickets = false;
    let loadedProps = false;
    let loadedConfig = false;

    const markLoaded = () => {
      if (loadedTickets && loadedProps && loadedConfig) {
        setLoadingData(false);
      }
    };

    const handleErr = (err: Error) => {
      console.error("Firestore sync error:", err);
      setSyncError(err.message);
      setLoadingData(false);
    };

    const unsubTickets = subscribeTickets(
      user.uid,
      (items) => {
        setTickets(items);
        loadedTickets = true;
        markLoaded();
      },
      handleErr
    );

    const unsubProps = subscribeProperties(
      user.uid,
      (items) => {
        setProperties(items);
        loadedProps = true;
        markLoaded();
      },
      handleErr
    );

    const unsubConfig = subscribeSystemConfig(
      user.uid,
      (cfg) => {
        setConfig(cfg);
        loadedConfig = true;
        markLoaded();
      },
      handleErr
    );

    const unsubAudit = subscribeAuditLogs(
      user.uid,
      (logs) => {
        setAuditLogs(logs);
      },
      handleErr
    );

    return () => {
      unsubTickets();
      unsubProps();
      unsubConfig();
      unsubAudit();
    };
  }, [user, workspaceReady]);

  return (
    <WorkspaceContext.Provider
      value={{
        tickets,
        properties,
        config,
        auditLogs,
        loadingData,
        syncError,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace deve ser usado dentro de WorkspaceProvider.");
  }
  return ctx;
}
