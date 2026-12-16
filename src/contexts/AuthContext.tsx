import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ensureWorkspaceSeeded } from "@/lib/firestoreService";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  workspaceReady: boolean;
  workspaceError: string | null;
  isDemo: boolean;
  displayName: string;
  email: string;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    name: string,
    agencyName: string,
    email: string,
    password: string
  ) => Promise<void>;
  signInDemo: () => Promise<User>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setWorkspaceError(null);
        try {
          const emailLabel =
            firebaseUser.email || "operador.demo@roume.com.br";
          const agencyLabel =
            firebaseUser.displayName || "Roume Operações Imobiliárias";
          await ensureWorkspaceSeeded(firebaseUser.uid, emailLabel, agencyLabel);
          setWorkspaceReady(true);
        } catch (err: unknown) {
          console.error("Erro ao inicializar workspace Firestore:", err);
          setWorkspaceError(
            err instanceof Error
              ? err.message
              : "Falha ao inicializar banco Firestore."
          );
          setWorkspaceReady(true);
        }
      } else {
        setWorkspaceReady(false);
        setWorkspaceError(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerWithEmail = async (
    name: string,
    agencyName: string,
    email: string,
    password: string
  ) => {
    const cred = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    await updateProfile(cred.user, {
      displayName: name.trim(),
    });
    await ensureWorkspaceSeeded(
      cred.user.uid,
      email.trim(),
      agencyName.trim() || "Roume Operações Imobiliárias"
    );
  };

  const signInDemo = async (): Promise<User> => {
    if (auth.currentUser) {
      return auth.currentUser;
    }
    const cred = await signInAnonymously(auth);
    await ensureWorkspaceSeeded(
      cred.user.uid,
      "operador.demo@roume.com.br",
      "Roume Agência Demonstração"
    );
    return cred.user;
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
  };

  const isDemo = Boolean(user?.isAnonymous);
  const displayName =
    user?.displayName || (isDemo ? "Operador Demonstração" : "Gestor Roume");
  const email =
    user?.email || (isDemo ? "admin@roume.com.br (Demo)" : "");

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        workspaceReady,
        workspaceError,
        isDemo,
        displayName,
        email,
        signInWithEmail,
        registerWithEmail,
        signInDemo,
        sendPasswordReset,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return ctx;
}
