"use client";

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/context/SessionContext';
import { toast } from 'sonner';

interface AuthGuardProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

const AuthGuard = ({ children, adminOnly = false }: AuthGuardProps) => {
  const { session, user, isLoading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("AuthGuard useEffect: isLoading:", isLoading, "session:", !!session, "user role:", user?.role, "adminOnly:", adminOnly);

    if (isLoading) {
      console.log("AuthGuard useEffect: Ainda carregando sessão...");
      return;
    }

    if (!session) {
      console.log("AuthGuard useEffect: Nenhuma sessão encontrada, redirecionando para login.");
      toast.error("Você precisa estar logado para acessar esta página.");
      navigate('/login');
    } else if (adminOnly && user?.role !== 'admin') {
      console.log("AuthGuard useEffect: Usuário não é admin, redirecionando para home.");
      toast.error("Você não tem permissão para acessar esta área.");
      navigate('/'); // Redireciona para a home ou outra página
    } else {
      console.log("AuthGuard useEffect: Acesso permitido.");
    }
  }, [session, user, isLoading, navigate, adminOnly]);

  console.log("AuthGuard Render: isLoading:", isLoading, "session:", !!session, "user role:", user?.role, "adminOnly:", adminOnly);

  if (isLoading || !session || (adminOnly && user?.role !== 'admin')) {
    console.log("AuthGuard: Renderizando mensagem de carregamento/verificação.");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando ou verificando permissões...</p>
      </div>
    );
  }

  console.log("AuthGuard: Renderizando children.");
  return <>{children}</>;
};

export default AuthGuard;