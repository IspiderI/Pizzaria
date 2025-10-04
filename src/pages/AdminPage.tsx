"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { PlusCircle, Search } from 'lucide-react'; // Importar Search icon
import OrderManagementTable from '@/components/OrderManagementTable';
import PizzaFlavorManager from '@/components/PizzaFlavorManager';
import PizzaFlavorTable from '@/components/PizzaFlavorTable';
import CompanyInfoManager from '@/components/CompanyInfoManager';
import DeliveryNeighborhoodManager from '@/components/DeliveryNeighborhoodManager';
import SimpleItemManager from '@/components/SimpleItemManager';
import BaconPriceManager from '@/components/BaconPriceManager'; // Importar o novo componente
import PageBackground from '@/components/PageBackground';
import { Input } from '@/components/ui/input'; // Importar Input
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'; // Importar Select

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
  const [searchTermFlavors, setSearchTermFlavors] = useState(''); // Novo estado para busca de sabores
  const [selectedCategoryFlavors, setSelectedCategoryFlavors] = useState('all'); // Novo estado para filtro de categoria de sabores
  const [pizzaFlavorCount, setPizzaFlavorCount] = useState(0); // Novo estado para a contagem de sabores

  const fetchPizzaFlavors = async () => {
    setIsLoadingFlavors(true);
    let query = supabase
      .from('pizza_flavors')
      .select('*', { count: 'exact' }) // Adicionar count: 'exact'
      .order('name', { ascending: true });

    if (selectedCategoryFlavors !== 'all') {
      query = query.eq('category', selectedCategoryFlavors);
    }

    if (searchTermFlavors) {
      query = query.or(`name.ilike.%${searchTermFlavors}%,description.ilike.%${searchTermFlavors}%`);
    }

    const { data, count, error } = await query; // Obter count do retorno

    if (error) {
      console.error("Erro ao carregar sabores de pizza:", error);
      toast.error("Falha ao carregar sabores de pizza.");
      setPizzaFlavors([]);
      setPizzaFlavorCount(0); // Resetar contagem em caso de erro
    } else {
      setPizzaFlavors(data as PizzaFlavor[]);
      setPizzaFlavorCount(count || 0); // Atualizar a contagem
    }
    setIsLoadingFlavors(false);
  };

  useEffect(() => {
    if (activeTab === "pizza-flavors") {
      fetchPizzaFlavors();
    }
  }, [activeTab, searchTermFlavors, selectedCategoryFlavors]); // Refetch quando a aba, busca ou categoria muda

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
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6"> {/* Ajustado grid-cols */}
            <TabsTrigger value="orders">Controle de Pedidos</TabsTrigger>
            <TabsTrigger value="pizza-flavors">Sabores de Pizza</TabsTrigger>
            <TabsTrigger value="other-items">Outros Itens do Cardápio</TabsTrigger>
            <TabsTrigger value="company-info">Informações da Empresa</TabsTrigger>
            <TabsTrigger value="delivery-neighborhoods">Bairros de Entrega</TabsTrigger>
            <TabsTrigger value="price-settings">Configurações de Preço</TabsTrigger> {/* Nova aba */}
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
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Buscar sabor por nome ou descrição..."
                  className="pl-9"
                  value={searchTermFlavors}
                  onChange={(e) => setSearchTermFlavors(e.target.value)}
                />
              </div>
              <Select onValueChange={setSelectedCategoryFlavors} value={selectedCategoryFlavors}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filtrar por Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Categorias</SelectItem>
                  <SelectItem value="traditional">Tradicional</SelectItem>
                  <SelectItem value="special">Especial</SelectItem>
                  <SelectItem value="dessert">Doce</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-muted-foreground text-sm flex items-center">({pizzaFlavorCount} sabores)</span> {/* Exibir a contagem aqui */}
            </div>
            <PizzaFlavorTable
              flavors={pizzaFlavors} // pizzaFlavors já estará filtrado pela função fetchPizzaFlavors
              isLoading={isLoadingFlavors}
              onEditFlavor={handleOpenPizzaFlavorModal}
              onRefreshFlavors={handlePizzaFlavorSaved} // Usando a função genérica de refresh
            />
          </TabsContent>

          <TabsContent value="other-items" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Outros Itens do Cardápio</h2>
            <SimpleItemManager />
          </TabsContent>

          <TabsContent value="company-info" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Informações da Empresa</h2>
            <CompanyInfoManager />
          </TabsContent>

          <TabsContent value="delivery-neighborhoods" className="mt-6">
            <h2 className="text-2xl font-semibold mb-4">Gerenciar Bairros de Entrega</h2>
            <DeliveryNeighborhoodManager />
          </TabsContent>

          <TabsContent value="price-settings" className="mt-6"> {/* Nova aba para configurações de preço */}
            <h2 className="text-2xl font-semibold mb-4">Configurações de Preço</h2>
            <BaconPriceManager /> {/* Renderiza o novo componente aqui */}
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