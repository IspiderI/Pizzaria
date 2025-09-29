"use client";

import React from 'react';

interface PageBackgroundProps {
  children: React.ReactNode;
}

const PageBackground = ({ children }: PageBackgroundProps) => {
  return (
    <div className="min-h-screen relative">
      {/* Plano de Fundo com Imagem e Desfoque */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center filter blur-md opacity-50"
        style={{ backgroundImage: `url('https://picsum.photos/seed/pizza-background-2/1920/1080')` }}
      ></div>
      {/* Conteúdo da página sobre o plano de fundo */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default PageBackground;