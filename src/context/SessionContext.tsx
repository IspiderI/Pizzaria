"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SessionContextType {
  session: Session | null;
  user: (User & { role?: string }) | null;
  isLoading: boolean;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionContextProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<(User & { role?: string }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
      console.log("SessionContext: Iniciando getSession...");
      try {
        const { data, error } = await supabase.auth.getSession();
        
        console.log("SessionContext: Resultado de supabase.auth.getSession() -> data:", data, "error:", error);

        if (error) {
          console.error("SessionContext: Erro ao obter sessão:", error);
          toast.error("Erro ao carregar sessão.");
          return; // Sai da função em caso de erro
        }
        
        const currentSession = data.session;
        setSession(currentSession);

        if (currentSession) {
          console.log("SessionContext: Sessão encontrada, buscando perfil para user ID:", currentSession.user.id);
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', currentSession.user.id)
            .single();

          if (profileError && profileError.code !== 'PGRST116') { // PGRST116 significa 'no rows found'
            console.error("SessionContext: Erro ao buscar papel do usuário:", profileError);
            toast.error("Erro ao carregar perfil do usuário.");
          }
          const userWithRole = { ...currentSession.user, role: profileData?.role || 'user' };
          setUser(userWithRole);
          console.log("SessionContext: Usuário com papel:", userWithRole);
        } else {
          setUser(null);
          console.log("SessionContext: Nenhuma sessão ativa.");
        }
      } catch (e) {
        console.error("SessionContext: Erro inesperado em getSession:", e);
        toast.error("Erro inesperado ao carregar sessão.");
      } finally {
        setIsLoading(false);
        console.log("SessionContext: getSession concluído, isLoading:", false);
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log("SessionContext: onAuthStateChange event:", event, "session:", currentSession ? "presente" : "ausente");
        setSession(currentSession);
        if (currentSession) {
          console.log("SessionContext: onAuthStateChange - Sessão encontrada, buscando perfil para user ID:", currentSession.user.id);
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', currentSession.user.id)
            .single();

          if (profileError && profileError.code !== 'PGRST116') {
            console.error("SessionContext: onAuthStateChange - Erro ao buscar papel do usuário:", profileError);
            toast.error("Erro ao carregar perfil do usuário.");
          }
          const userWithRole = { ...currentSession.user, role: profileData?.role || 'user' };
          setUser(userWithRole);
          console.log("SessionContext: onAuthStateChange - Usuário com papel:", userWithRole);
        } else {
          setUser(null);
          console.log("SessionContext: onAuthStateChange - Nenhuma sessão ativa.");
        }
        setIsLoading(false);
        console.log("SessionContext: onAuthStateChange concluído, isLoading:", false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return (
    <SessionContext.Provider value={{ session, user, isLoading }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionContextProvider');
  }
  return context;
};