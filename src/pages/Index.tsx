"use client";

import React, { useState, useEffect } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import MenuItem from "@/components/MenuItem";
import DrinkItem from "@/components/DrinkItem";
import CartSheet from "@/components/CartSheet";
import SidebarMenu from "@/components/SidebarMenu";
import { Input } from "@/components/ui/input";
import PastelItem from "@/components/PastelItem";
import PortionItem from "@/components/PortionItem";
import AddOnItem from "@/components/AddOnItem";
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

// Interfaces para os dados do Supabase
interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
  image: string;
  category: string;
  is_visible: boolean;
}

interface SimpleMenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image: string;
  category: string;
  is_visible: boolean;
}

interface PizzaSizeOption {
  size: string;
  price: number;
  maxFlavors: number;
}

interface PizzaBorderOption {
  name: string;
  price: number;
}

// Opções de tamanho e borda (ainda hardcoded, mas podem ser gerenciadas no futuro)
const pizzaSizes: PizzaSizeOption[] = [
  { size: "Broto", price: 38.00, maxFlavors: 1 },
  { size: "Pequena", price: 46.00, maxFlavors: 2 },
  { size: "Média", price: 58.00, maxFlavors: 3 },
  { size: "Grande", price: 78.00, maxFlavors: 3 },
  { size: "Família", price: 88.00, maxFlavors: 4 },
];

const specialPizzaSizes: PizzaSizeOption[] = [
  { size: "Broto", price: 43.00, maxFlavors: 1 },
  { size: "Pequena", price: 53.00, maxFlavors: 2 },
  { size: "Média", price: 68.00, maxFlavors: 3 },
  { size: "Grande", price: 88.00, maxFlavors: 3 },
  { size: "Família", price: 100.00, maxFlavors: 4 },
];

const dessertPizzaSizes: PizzaSizeOption[] = [
  { size: "Broto", price: 43.00, maxFlavors: 1 },
  { size: "Pequena", price: 53.00, maxFlavors: 2 },
  { size: "Média", price: 68.00, maxFlavors: 3 },
  { size: "Grande", price: 88.00, maxFlavors: 3 },
  { size: "Família", price: 100.00, maxFlavors: 4 },
];

const pizzaBorderOptions: PizzaBorderOption[] = [
  { name: "Sem Borda", price: 0.00 },
  { name: "Chocolate Preto", price: 12.00 },
  { name: "Chocolate Branco", price: 12.00 },
  { name: "Calabresa", price: 10.00 },
  { name: "Catupiry", price: 10.00 },
  { name: "Cheddar", price: 10.00 },
];

const Index = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [traditionalPizzaFlavors, setTraditionalPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [specialPizzaFlavors, setSpecialPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [dessertPizzaFlavors, setDessertPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [drinks, setDrinks] = useState<SimpleMenuItem[]>([]);
  const [pastels, setPastels] = useState<SimpleMenuItem[]>([]);
  const [portions, setPortions] = useState<SimpleMenuItem[]>([]);
  const [addOns, setAddOns] = useState<SimpleMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMenuData = async () => {
      setIsLoading(true);
      try {
        // Fetch Pizza Flavors
        const { data: pizzaFlavorsData, error: pizzaFlavorsError } = await supabase
          .from('pizza_flavors')
          .select('*')
          .eq('is_visible', true) // Filtrar apenas visíveis
          .order('name', { ascending: true });

        if (pizzaFlavorsError) throw pizzaFlavorsError;

        setTraditionalPizzaFlavors(pizzaFlavorsData.filter(f => f.category === 'traditional') as PizzaFlavor[]);
        setSpecialPizzaFlavors(pizzaFlavorsData.filter(f => f.category === 'special') as PizzaFlavor[]);
        setDessertPizzaFlavors(pizzaFlavorsData.filter(f => f.category === 'dessert') as PizzaFlavor[]);

        // Fetch Simple Menu Items
        const { data: simpleItemsData, error: simpleItemsError } = await supabase
          .from('simple_menu_items')
          .select('*')
          .eq('is_visible', true) // Filtrar apenas visíveis
          .order('name', { ascending: true });

        if (simpleItemsError) throw simpleItemsError;

        setDrinks(simpleItemsData.filter(item => item.category === 'drink') as SimpleMenuItem[]);
        setPastels(simpleItemsData.filter(item => item.category === 'pastel') as SimpleMenuItem[]);
        setPortions(simpleItemsData.filter(item => item.category === 'portion') as SimpleMenuItem[]);
        setAddOns(simpleItemsData.filter(item => item.category === 'add_on') as SimpleMenuItem[]);

      } catch (error: any) {
        console.error("Erro ao carregar dados do cardápio:", error);
        toast.error("Falha ao carregar o cardápio. Tente novamente.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMenuData();
  }, []);

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtra os sabores de pizza
  const filterFlavors = (flavors: PizzaFlavor[]) =>
    flavors.filter(flavor =>
      flavor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (flavor.description && flavor.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredTraditionalPizzaFlavors = filterFlavors(traditionalPizzaFlavors);
  const filteredSpecialPizzaFlavors = filterFlavors(specialPizzaFlavors);
  const filteredDessertPizzaFlavors = filterFlavors(dessertPizzaFlavors);

  // Filtra outros itens do menu
  const filterSimpleItems = (items: SimpleMenuItem[]) =>
    items.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredDrinks = filterSimpleItems(drinks);
  const filteredPastels = filterSimpleItems(pastels);
  const filteredPortions = filterSimpleItems(portions);
  const filteredAddOns = filterSimpleItems(addOns);

  // Verifica se há algum item filtrado para exibir a mensagem "Nenhum item encontrado"
  const anyPizzaFlavorFiltered = filteredTraditionalPizzaFlavors.length > 0 || filteredSpecialPizzaFlavors.length > 0 || filteredDessertPizzaFlavors.length > 0;
  const anyOtherItemFiltered = filteredDrinks.length > 0 || filteredPastels.length > 0 || filteredPortions.length > 0 || filteredAddOns.length > 0;
  const allItemsFiltered = anyPizzaFlavorFiltered || anyOtherItemFiltered;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <SidebarMenu onNavigate={handleNavigate} />
            <h1 className="text-2xl font-bold text-primary">Pizzaria Vô Maria</h1>
          </div>
          <div className="flex items-center gap-4">
            <Input
              type="text"
              placeholder="Buscar no cardápio..."
              className="max-w-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <CartSheet />
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 py-8">
        <h2 className="text-4xl font-extrabold text-center mb-10 text-foreground">Nosso Cardápio Delicioso</h2>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-[300px] w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <>
            {/* Seção de Pizzas Tradicionais */}
            {(searchTerm === '' || filteredTraditionalPizzaFlavors.length > 0) && (
              <section id="traditional-pizzas-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Tradicionais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <MenuItem
                    pizzaCategoryName="Pizzas Tradicionais"
                    availableFlavors={filteredTraditionalPizzaFlavors}
                    sizes={pizzaSizes}
                    borderOptions={pizzaBorderOptions}
                    image="https://picsum.photos/seed/pizza-tradicional/400/300"
                  />
                </div>
              </section>
            )}

            {/* Seção de Pizzas Especiais */}
            {(searchTerm === '' || filteredSpecialPizzaFlavors.length > 0) && (
              <section id="special-pizzas-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Especiais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <MenuItem
                    pizzaCategoryName="Pizzas Especiais"
                    availableFlavors={filteredSpecialPizzaFlavors}
                    sizes={specialPizzaSizes}
                    borderOptions={pizzaBorderOptions}
                    image="https://picsum.photos/seed/pizza-especial/400/300"
                  />
                </div>
              </section>
            )}

            {/* Seção de Pizzas Doces */}
            {(searchTerm === '' || filteredDessertPizzaFlavors.length > 0) && (
              <section id="dessert-pizzas-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Doces</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <MenuItem
                    pizzaCategoryName="Pizzas Doces"
                    availableFlavors={filteredDessertPizzaFlavors}
                    sizes={dessertPizzaSizes}
                    borderOptions={pizzaBorderOptions}
                    image="https://picsum.photos/seed/pizza-doce/400/300"
                  />
                </div>
              </section>
            )}

            {/* Outros itens do menu (Pastéis, Porções, Adicionais, Bebidas) */}
            {filteredPastels.length > 0 && (
              <section id="pastels-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pastéis</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredPastels.map((pastel) => (
                    <PastelItem
                      key={pastel.id}
                      id={pastel.id}
                      name={pastel.name}
                      description={pastel.description}
                      price={pastel.price}
                      image={pastel.image}
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredPortions.length > 0 && (
              <section id="portions-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Porções</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredPortions.map((portion) => (
                    <PortionItem
                      key={portion.id}
                      id={portion.id}
                      name={portion.name}
                      description={portion.description}
                      price={portion.price}
                      image={portion.image}
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredAddOns.length > 0 && (
              <section id="add-ons-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Adicionais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredAddOns.map((addOn) => (
                    <AddOnItem
                      key={addOn.id}
                      id={addOn.id}
                      name={addOn.name}
                      price={addOn.price}
                      image={addOn.image}
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredDrinks.length > 0 && (
              <section id="drinks-section">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Bebidas</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredDrinks.map((drink) => (
                    <DrinkItem
                      key={drink.id}
                      id={drink.id}
                      name={drink.name}
                      price={drink.price}
                      image={drink.image}
                    />
                  ))}
                </div>
              </section>
            )}

            {!allItemsFiltered && (
              <p className="text-center text-muted-foreground text-lg mt-10">Nenhum item encontrado para "{searchTerm}".</p>
            )}
          </>
        )}
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;