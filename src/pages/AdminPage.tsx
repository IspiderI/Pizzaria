"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { PlusCircle } from 'lucide-react';
import OrderManagementTable from '@/components/OrderManagementTable';
import PizzaFlavorManager from '@/components/PizzaFlavorManager';
import PizzaFlavorTable from '@/components/PizzaFlavorTable';
import CompanyInfoManager from '@/components/CompanyInfoManager';
import DeliveryNeighborhoodManager from '@/components/DeliveryNeighborhoodManager';
import SimpleItemManager from '@/components/SimpleItemManager'; // Importar SimpleItemManager
import PageBackground from '@/components/PageBackground';

interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
  image: string;
  category: string;
  is_visible: boolean;
}

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState("orders");
  const [isPizzaFlavorModalOpen, setIsPizzaFlavorModalOpen] = useState(false);
  const [editingPizzaFlavor, setEditingPizzaFlavor] = useState<PizzaFlavor | null>(null);
  const [pizzaFlavors, setPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [isLoadingFlavors, setIsLoadingFlavors] = useState(true);

  const fetchPizzaFlavors = async () => {
    setIsLoadingFlavors(true);
    const { data, error } = await supabase
      .from('pizza_flavors')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error("Erro ao carregar sabores de pizza:", error);
      toast.error("Falha ao carregar sabores de pizza.");
    } else {
      setPizzaFlavors(data as PizzaFlavor[]);
    }
    setIsLoadingFlavors(false);
  };

  useEffect(() => {
    if (activeTab === "pizza-flavors") {
      fetchPizzaFlavors();
    }
  }, [activeTab]);

  const handleOpenPizzaFlavorModal = (flavor?: PizzaFlavor) => {
    setEditingPizzaFlavor(flavor || null);
    setIsPizzaFlavorModalOpen(true);
  };

  const handleClosePizzaFlavorModal = () => {
    setIsPizzaFlavorModalOpen(false);
    setEditingPizzaFlavor(null);
  };

  const handlePizzaFlavorSaved = () => {
    fetchPizzaFlavors(); // Recarrega os sabores após salvar
  };

  return (
    <PageBackground>
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">Painel de Administração</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5"> {/* Ajustado para 5 colunas */}
            <TabsTrigger value="orders">Controle de Pedidos</TabsTrigger>
            <TabsTrigger value="pizza-flavors">Sabores de Pizza</TabsTrigger>
            <TabsTrigger value="other-items">Outros Itens do Cardápio</TabsTrigger> {/* Nova aba */}
            <TabsTrigger value="company-info">Informações da Empresa</TabsTrigger>
            <TabsTrigger value="delivery-neighborhoods">Bairros de Entrega</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Pedidos</h2>
            <OrderManagementTable />
          </TabsContent>

          <TabsContent value="pizza-flavors" className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Gerenciar Sabores de Pizza</h2>
              <Button onClick={() => handleOpenPizzaFlavorModal()}>
                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Sabor
              </Button>
            </div>
            <PizzaFlavorTable
              flavors={pizzaFlavors}
              isLoading={isLoadingFlavors}
              onEditFlavor={handleOpenPizzaFlavorModal}
              onDeleteFlavor={handlePizzaFlavorSaved}
            />
          </TabsContent>

          {/* Nova aba para Outros Itens do Cardápio */}
          <TabsContent value="other-items" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Outros Itens do Cardápio</h2>
            <SimpleItemManager /> {/* Renderiza o SimpleItemManager aqui */}
          </TabsContent>

          {/* Aba para Informações da Empresa */}
          <TabsContent value="company-info" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Informações da Empresa</h2>
            <CompanyInfoManager />
          </TabsContent>

          {/* Aba para Bairros de Entrega */}
          <TabsContent value="delivery-neighborhoods" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Bairros de Entrega</h2>
            <DeliveryNeighborhoodManager />
          </TabsContent>
        </Tabs>

        <PizzaFlavorManager
          isOpen={isPizzaFlavorModalOpen}
          onClose={handleClosePizzaFlavorModal}
          editingFlavor={editingPizzaFlavor}
          onFlavorSaved={handlePizzaFlavorSaved}
        />
      </div>
    </PageBackground>
  );
};

export default AdminPage;