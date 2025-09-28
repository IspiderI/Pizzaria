"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner'; // Correção aqui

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
          return; 
        }
        
        const currentSession = data.session;
        setSession(currentSession);

        if (currentSession) {
          console.log("SessionContext: Sessão encontrada, buscando perfil para user ID:", currentSession.user.id);
          let userRole = 'user'; // Default role
          try {
            const { data: profileData, error: profileError } = await supabase
              .from('profiles')
              .select('role')
              .eq('id', currentSession.user.id)
              .single();

            if (profileError) {
              if (profileError.code === 'PGRST116') { // No rows found
                console.warn("SessionContext: Perfil não encontrado para o usuário. Usando papel padrão 'user'.", currentSession.user.id);
              } else {
                console.error("SessionContext: Erro ao buscar papel do usuário:", profileError);
                toast.error("Erro ao carregar perfil do usuário.");
              }
            } else {
              userRole = profileData?.role || 'user';
              console.log("SessionContext: Profile data fetched:", profileData);
            }
          } catch (e) {
            console.error("SessionContext: Erro inesperado ao buscar perfil:", e);
            toast.error("Erro inesperado ao carregar perfil do usuário.");
          }
          const userWithRole = { ...currentSession.user, role: userRole };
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
        try { // Wrap the entire callback content in try-catch
          setSession(currentSession);
          let userRole = 'user'; // Default role
          if (currentSession) {
            console.log("SessionContext: onAuthStateChange - Sessão encontrada, buscando perfil para user ID:", currentSession.user.id);
            try {
              const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', currentSession.user.id)
                .single();

              if (profileError) {
                if (profileError.code === 'PGRST116') { // No rows found
                  console.warn("SessionContext: onAuthStateChange - Perfil não encontrado para o usuário. Usando papel padrão 'user'.", currentSession.user.id);
                } else {
                  console.error("SessionContext: onAuthStateChange - Erro ao buscar papel do usuário:", profileError);
                  toast.error("Erro ao carregar perfil do usuário.");
                }
              } else {
                userRole = profileData?.role || 'user';
                console.log("SessionContext: onAuthStateChange - Profile data fetched:", profileData);
              }
            } catch (e) {
              console.error("SessionContext: onAuthStateChange - Erro inesperado ao buscar perfil:", e);
              toast.error("Erro inesperado ao carregar perfil do usuário.");
            }
            const userWithRole = { ...currentSession.user, role: userRole };
            setUser(userWithRole);
            console.log("SessionContext: onAuthStateChange - Usuário com papel:", userWithRole);
          } else {
            setUser(null);
            console.log("SessionContext: onAuthStateChange - Nenhuma sessão ativa.");
          }
        } catch (e) {
          console.error("SessionContext: Erro inesperado no onAuthStateChange callback:", e);
          toast.error("Erro inesperado no processo de autenticação.");
        } finally { // Ensure isLoading is set to false here
          setIsLoading(false);
          console.log("SessionContext: onAuthStateChange concluído, isLoading:", false);
        }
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