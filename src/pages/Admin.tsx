"use client";

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CompanyInfoManager from '@/components/CompanyInfoManager';
import OrderManagementTable from '@/components/OrderManagementTable'; // Importando o novo componente

const Admin = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Painel de Administração</h1>

      <Tabs defaultValue="company-info" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3"> {/* Ajustado para 3 colunas */}
          <TabsTrigger value="company-info">Informações da Empresa</TabsTrigger>
          <TabsTrigger value="financial-control">Controle Financeiro</TabsTrigger> {/* Nova aba */}
          {/* Adicione outras abas aqui se houver */}
        </TabsList>
        <TabsContent value="company-info">
          <CompanyInfoManager />
        </TabsContent>
        <TabsContent value="financial-control"> {/* Conteúdo da nova aba */}
          <OrderManagementTable />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Admin;