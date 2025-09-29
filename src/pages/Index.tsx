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
import { Pizza } from 'lucide-react';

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

interface CategoryImage {
  category_name: string;
  image_url: string;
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
  const [allTraditionalPizzaFlavors, setAllTraditionalPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [allSpecialPizzaFlavors, setAllSpecialPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [allDessertPizzaFlavors, setAllDessertPizzaFlavors] = useState<PizzaFlavor[]>([]);
  const [allDrinks, setAllDrinks] = useState<SimpleMenuItem[]>([]);
  const [allPastels, setAllPastels] = useState<SimpleMenuItem[]>([]);
  const [allPortions, setAllPortions] = useState<SimpleMenuItem[]>([]);
  const [allAddOns, setAllAddOns] = useState<SimpleMenuItem[]>([]);
  const [categoryImages, setCategoryImages] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMenuData = async () => {
      setIsLoading(true);
      try {
        // Fetch Category Images
        const { data: imagesData, error: imagesError } = await supabase
          .from('category_images')
          .select('category_name, image_url');

        if (imagesError) throw imagesError;
        const imagesMap = imagesData.reduce((acc, item) => {
          acc[item.category_name] = item.image_url;
          return acc;
        }, {} as Record<string, string>);
        setCategoryImages(imagesMap);

        // Fetch Pizza Flavors
        const { data: pizzaFlavorsData, error: pizzaFlavorsError } = await supabase
          .from('pizza_flavors')
          .select('*')
          .eq('is_visible', true)
          .order('name', { ascending: true });

        if (pizzaFlavorsError) throw pizzaFlavorsError;

        setAllTraditionalPizzaFlavors(pizzaFlavorsData.filter(f => f.category === 'traditional') as PizzaFlavor[]);
        setAllSpecialPizzaFlavors(pizzaFlavorsData.filter(f => f.category === 'special') as PizzaFlavor[]);
        setAllDessertPizzaFlavors(pizzaFlavorsData.filter(f => f.category === 'dessert') as PizzaFlavor[]);

        // Fetch Simple Menu Items
        const { data: simpleItemsData, error: simpleItemsError } = await supabase
          .from('simple_menu_items')
          .select('*')
          .eq('is_visible', true)
          .order('name', { ascending: true });

        if (simpleItemsError) throw simpleItemsError;

        setAllDrinks(simpleItemsData.filter(item => item.category === 'drink') as SimpleMenuItem[]);
        setAllPastels(simpleItemsData.filter(item => item.category === 'pastel') as SimpleMenuItem[]);
        setAllPortions(simpleItemsData.filter(item => item.category === 'portion') as SimpleMenuItem[]);
        setAllAddOns(simpleItemsData.filter(item => item.category === 'add_on') as SimpleMenuItem[]);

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

  const filterFlavorsForSectionDisplay = (flavors: PizzaFlavor[]) =>
    flavors.filter(flavor =>
      flavor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (flavor.description && flavor.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredTraditionalPizzaFlavorsForDisplay = filterFlavorsForSectionDisplay(allTraditionalPizzaFlavors);
  const filteredSpecialPizzaFlavorsForDisplay = filterFlavorsForSectionDisplay(allSpecialPizzaFlavors);
  const filteredDessertPizzaFlavorsForDisplay = filterFlavorsForSectionDisplay(allDessertPizzaFlavors);

  const filterSimpleItemsForSectionDisplay = (items: SimpleMenuItem[]) =>
    items.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredDrinksForDisplay = filterSimpleItemsForSectionDisplay(allDrinks);
  const filteredPastelsForDisplay = filterSimpleItemsForSectionDisplay(allPastels);
  const filteredPortionsForDisplay = filterSimpleItemsForSectionDisplay(allPortions);
  const filteredAddOnsForDisplay = filterSimpleItemsForSectionDisplay(allAddOns);

  const anyPizzaFlavorFiltered = filteredTraditionalPizzaFlavorsForDisplay.length > 0 || filteredSpecialPizzaFlavorsForDisplay.length > 0 || filteredDessertPizzaFlavorsForDisplay.length > 0;
  const anyOtherItemFiltered = filteredDrinksForDisplay.length > 0 || filteredPastelsForDisplay.length > 0 || filteredPortionsForDisplay.length > 0 || filteredAddOnsForDisplay.length > 0;
  const allItemsFiltered = anyPizzaFlavorFiltered || anyOtherItemFiltered;

  // Função para obter a URL da imagem da categoria ou um placeholder
  const getCategoryImage = (categoryName: string, defaultImage: string) => {
    return categoryImages[categoryName] || defaultImage;
  };

  return (
    <div className="min-h-screen relative">
      {/* Plano de Fundo com Imagem e Desfoque */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center filter blur-md opacity-50"
        style={{ backgroundImage: `url('${getCategoryImage("Background Principal", 'https://picsum.photos/seed/pizza-background/1920/1080')}')` }}
      ></div>

      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <SidebarMenu onNavigate={handleNavigate} />
            <Pizza className="h-6 w-6 text-primary" />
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

      <main className="container mx-auto p-4 py-8 relative z-10">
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
            {(searchTerm === '' || filteredTraditionalPizzaFlavorsForDisplay.length > 0) && (
              <section id="traditional-pizzas-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Tradicionais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <MenuItem
                    pizzaCategoryName="Pizzas Tradicionais"
                    availableFlavors={allTraditionalPizzaFlavors}
                    sizes={pizzaSizes}
                    borderOptions={pizzaBorderOptions}
                    image={getCategoryImage("Pizzas Tradicionais", "https://picsum.photos/seed/pizza-tradicional/400/300")}
                  />
                </div>
              </section>
            )}

            {/* Seção de Pizzas Especiais */}
            {(searchTerm === '' || filteredSpecialPizzaFlavorsForDisplay.length > 0) && (
              <section id="special-pizzas-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Especiais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <MenuItem
                    pizzaCategoryName="Pizzas Especiais"
                    availableFlavors={allSpecialPizzaFlavors}
                    sizes={specialPizzaSizes}
                    borderOptions={pizzaBorderOptions}
                    image={getCategoryImage("Pizzas Especiais", "https://picsum.photos/seed/pizza-especial/400/300")}
                  />
                </div>
              </section>
            )}

            {/* Seção de Pizzas Doces */}
            {(searchTerm === '' || filteredDessertPizzaFlavorsForDisplay.length > 0) && (
              <section id="dessert-pizzas-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Doces</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <MenuItem
                    pizzaCategoryName="Pizzas Doces"
                    availableFlavors={allDessertPizzaFlavors}
                    sizes={dessertPizzaSizes}
                    borderOptions={pizzaBorderOptions}
                    image={getCategoryImage("Pizzas Doces", "https://picsum.photos/seed/pizza-doce/400/300")}
                  />
                </div>
              </section>
            )}

            {/* Outros itens do menu (Pastéis, Porções, Adicionais, Bebidas) */}
            {filteredPastelsForDisplay.length > 0 && (
              <section id="pastels-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pastéis</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredPastelsForDisplay.map((pastel) => (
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

            {filteredPortionsForDisplay.length > 0 && (
              <section id="portions-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Porções</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredPortionsForDisplay.map((portion) => (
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

            {filteredAddOnsForDisplay.length > 0 && (
              <section id="add-ons-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Adicionais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredAddOnsForDisplay.map((addOn) => (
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

            {filteredDrinksForDisplay.length > 0 && (
              <section id="drinks-section">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Bebidas</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredDrinksForDisplay.map((drink) => (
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