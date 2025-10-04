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
import { Pizza, MapPin, Phone, Info } from 'lucide-react'; // Importar ícones adicionais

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

interface CompanyInfo {
  id: string;
  logo_url?: string;
  company_name: string;
  slogan_text?: string; // Novo campo
  company_address?: string;
  company_phone?: string;
  obs_text?: string;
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
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null); // Estado para informações da empresa
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMenuAndCompanyData = async () => {
      setIsLoading(true);
      try {
        // Fetch Company Info
        const { data: companyData, error: companyError } = await supabase
          .from('company_info')
          .select('*')
          .limit(1)
          .single();

        if (companyError && companyError.code !== 'PGRST116') {
          console.error("Erro ao carregar informações da empresa:", companyError);
          toast.error("Falha ao carregar informações da empresa.");
        } else if (companyData) {
          setCompanyInfo(companyData as CompanyInfo);
        }

        // Fetch Pizza Flavors
        const { data: pizzaFlavorsData, error: pizzaFlavorsError } = await supabase
          .from('pizza_flavors')
          .select('*')
          .eq('is_visible', true) // Filtrar apenas visíveis
          .order('name', { ascending: true });

        if (pizzaFlavorsError) throw pizzaFlavorsError;

        console.log("Dados brutos de sabores de pizza do Supabase:", pizzaFlavorsData);

        const traditionalFlavors = pizzaFlavorsData.filter(f => f.category === 'traditional') as PizzaFlavor[];
        const specialFlavors = pizzaFlavorsData.filter(f => f.category === 'special') as PizzaFlavor[];
        const dessertFlavors = pizzaFlavorsData.filter(f => f.category === 'dessert') as PizzaFlavor[];

        console.log("Sabores Tradicionais filtrados:", traditionalFlavors);
        console.log("Sabores Especiais filtrados:", specialFlavors);
        console.log("Sabores Doces filtrados:", dessertFlavors);

        setAllTraditionalPizzaFlavors(traditionalFlavors);
        setAllSpecialPizzaFlavors(specialFlavors);
        setAllDessertPizzaFlavors(dessertFlavors);

        // Fetch Simple Menu Items
        const { data: simpleItemsData, error: simpleItemsError } = await supabase
          .from('simple_menu_items')
          .select('*')
          .eq('is_visible', true) // Filtrar apenas visíveis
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

    fetchMenuAndCompanyData();
  }, []);

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtra os sabores de pizza para exibição das SEÇÕES (não para o modal)
  const filterFlavorsForSectionDisplay = (flavors: PizzaFlavor[]) =>
    flavors.filter(flavor =>
      flavor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (flavor.description && flavor.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredTraditionalPizzaFlavorsForDisplay = filterFlavorsForSectionDisplay(allTraditionalPizzaFlavors);
  const filteredSpecialPizzaFlavorsForDisplay = filterFlavorsForSectionDisplay(allSpecialPizzaFlavors);
  const filteredDessertPizzaFlavorsForDisplay = filterFlavorsForSectionDisplay(allDessertPizzaFlavors);

  // Filtra outros itens do menu para exibição das SEÇÕES (não para o modal)
  const filterSimpleItemsForSectionDisplay = (items: SimpleMenuItem[]) =>
    items.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredDrinksForDisplay = filterSimpleItemsForSectionDisplay(allDrinks);
  const filteredPastelsForDisplay = filterSimpleItemsForSectionDisplay(allPastels);
  const filteredPortionsForDisplay = filterSimpleItemsForSectionDisplay(allPortions);
  const filteredAddOnsForDisplay = filterSimpleItemsForSectionDisplay(allAddOns);

  // Verifica se há algum item filtrado para exibir a mensagem "Nenhum item encontrado"
  const anyPizzaFlavorFiltered = filteredTraditionalPizzaFlavorsForDisplay.length > 0 || filteredSpecialPizzaFlavorsForDisplay.length > 0 || filteredDessertPizzaFlavorsForDisplay.length > 0;
  const anyOtherItemFiltered = filteredDrinksForDisplay.length > 0 || filteredPastelsForDisplay.length > 0 || filteredPortionsForDisplay.length > 0 || filteredAddOnsForDisplay.length > 0;
  const allItemsFiltered = anyPizzaFlavorFiltered || anyOtherItemFiltered;

  return (
    <div className="min-h-screen relative">
      {/* Plano de Fundo com Imagem e Desfoque */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center filter blur-md opacity-50"
        style={{ backgroundImage: `url('https://picsum.photos/seed/pizza-background/1920/1080')` }}
      ></div>

      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <SidebarMenu onNavigate={handleNavigate} />
            {companyInfo?.logo_url ? (
              <img src={companyInfo.logo_url} alt="Logo da Empresa" className="h-10 w-10 object-contain" />
            ) : (
              <Pizza className="h-6 w-6 text-primary" />
            )}
            <div className="flex flex-col items-start">
              <h1 className="text-2xl font-bold text-primary">{companyInfo?.company_name || 'Pizzaria Vô Maria'}</h1>
              {/* Removido: {companyInfo?.slogan_text && (
                <p className="text-sm text-muted-foreground italic">{companyInfo.slogan_text}</p>
              )} */}
            </div>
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
        {companyInfo && (
          <div className="bg-card p-6 rounded-lg shadow-md mb-10 text-center">
            {/* Removido: <h2 className="text-3xl font-extrabold text-foreground mb-4">{companyInfo.company_name}</h2> */}
            {companyInfo.slogan_text && (
              <p className="text-xl text-primary mb-4 italic">{companyInfo.slogan_text}</p>
            )}
            {companyInfo.company_address && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(companyInfo.company_address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground flex items-center justify-center gap-2 mb-2 hover:underline"
              >
                <MapPin className="h-4 w-4" /> {companyInfo.company_address}
              </a>
            )}
            {companyInfo.company_phone && (
              <a href={`tel:${companyInfo.company_phone}`} className="text-muted-foreground flex items-center justify-center gap-2 mb-2 hover:underline">
                <Phone className="h-4 w-4" /> {companyInfo.company_phone}
              </a>
            )}
            {companyInfo.obs_text && (
              <p className="text-sm text-accent-foreground italic mt-4 flex items-center justify-center gap-2">
                <Info className="h-4 w-4" /> {companyInfo.obs_text}
              </p>
            )}
          </div>
        )}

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
                    image="https://picsum.photos/seed/pizza-tradicional/400/300"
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
                    image="https://picsum.photos/seed/pizza-especial/400/300"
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
                    image="https://picsum.photos/seed/pizza-doce/400/300"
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