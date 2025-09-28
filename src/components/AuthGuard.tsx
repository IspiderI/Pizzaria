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
    if (isLoading) return;

    if (!session) {
      toast.error("Você precisa estar logado para acessar esta página.");
      navigate('/login');
    } else if (adminOnly && user?.role !== 'admin') {
      toast.error("Você não tem permissão para acessar esta área.");
      navigate('/'); // Redireciona para a home ou outra página
    }
  }, [session, user, isLoading, navigate, adminOnly]);

  if (isLoading || !session || (adminOnly && user?.role !== 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando ou verificando permissões...</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthGuard;