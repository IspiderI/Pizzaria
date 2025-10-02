"use client";

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PizzaFlavorManager from '@/components/PizzaFlavorManager';
import SimpleItemManager from '@/components/SimpleItemManager';
import CompanyInfoManager from '@/components/CompanyInfoManager'; // Importar o novo componente
import PageBackground from '@/components/PageBackground';

const AdminPage = () => {
  const navigate = useNavigate();

  return (
    <PageBackground>
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Button>
          <h1 className="text-3xl font-bold">Administração do Cardápio</h1>
          <div className="w-16"></div>
        </div>

        <Tabs defaultValue="pizza-flavors" className="w-full">
          <TabsList className="grid w-full grid-cols-3"> {/* Aumentar para 3 colunas */}
            <TabsTrigger value="pizza-flavors">Gerenciar Sabores de Pizza</TabsTrigger>
            <TabsTrigger value="other-items">Gerenciar Outros Itens</TabsTrigger>
            <TabsTrigger value="company-info">Informações da Empresa</TabsTrigger> {/* Nova aba */}
          </TabsList>

          <TabsContent value="pizza-flavors" className="mt-6">
            <PizzaFlavorManager />
          </TabsContent>

          <TabsContent value="other-items" className="mt-6">
            <SimpleItemManager />
          </TabsContent>

          <TabsContent value="company-info" className="mt-6"> {/* Novo conteúdo da aba */}
            <CompanyInfoManager />
          </TabsContent>
        </Tabs>
      </div>
    </PageBackground>
  );
};

export default AdminPage;