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
import CustomizableSimpleItemModal from "@/components/CustomizableSimpleItemModal"; // Importar o novo modal
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Pizza, MapPin, Phone, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; // Importar Card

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

interface CustomizableItemSize {
  id: string;
  item_id: string;
  size_name: string;
  price: number;
  description?: string;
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
  slogan_text?: string;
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
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Estados para o Pastel Especial personalizável
  const [pastelEspecialItem, setPastelEspecialItem] = useState<SimpleMenuItem | null>(null);
  const [pastelEspecialSizes, setPastelEspecialSizes] = useState<CustomizableItemSize[]>([]);
  const [isPastelEspecialModalOpen, setIsPastelEspecialModalOpen] = useState(false);

  // Estados para o Pastel Tradicional personalizável
  const [pastelTradicionalItem, setPastelTradicionalItem] = useState<SimpleMenuItem | null>(null);
  const [pastelTradicionalSizes, setPastelTradicionalSizes] = useState<CustomizableItemSize[]>([]);
  const [isPastelTradicionalModalOpen, setIsPastelTradicionalModalOpen] = useState(false);

  // Estados para a Batata Frita personalizável
  const [batataFritaItem, setBatataFritaItem] = useState<SimpleMenuItem | null>(null);
  const [batataFritaSizes, setBatataFritaSizes] = useState<CustomizableItemSize[]>([]);
  const [isBatataFritaModalOpen, setIsBatataFritaModalOpen] = useState(false);

  // Estados para a Água personalizável
  const [aguaItem, setAguaItem] = useState<SimpleMenuItem | null>(null);
  const [aguaSizes, setAguaSizes] = useState<CustomizableItemSize[]>([]);
  const [isAguaModalOpen, setIsAguaModalOpen] = useState(false);

  // Estados para a Coca-Cola personalizável
  const [cocaColaItem, setCocaColaItem] = useState<SimpleMenuItem | null>(null);
  const [cocaColaSizes, setCocaColaSizes] = useState<CustomizableItemSize[]>([]);
  const [isCocaColaModalOpen, setIsCocaColaModalOpen] = useState(false);

  // NOVOS Estados para o Guaraná Antarctica personalizável
  const [guaranaItem, setGuaranaItem] = useState<SimpleMenuItem | null>(null);
  const [guaranaSizes, setGuaranaSizes] = useState<CustomizableItemSize[]>([]);
  const [isGuaranaModalOpen, setIsGuaranaModalOpen] = useState(false);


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

        // Fetch Pizza Flavors - FILTRO is_visible REATIVADO
        const { data: pizzaFlavorsData, error: pizzaFlavorsError } = await supabase
          .from('pizza_flavors')
          .select('*')
          .eq('is_visible', true)
          .order('name', { ascending: true });

        if (pizzaFlavorsError) throw pizzaFlavorsError;

        const traditionalFlavors = pizzaFlavorsData.filter(f => f.category === 'traditional') as PizzaFlavor[];
        const specialFlavors = pizzaFlavorsData.filter(f => f.category === 'special') as PizzaFlavor[];
        const dessertFlavors = pizzaFlavorsData.filter(f => f.category === 'dessert') as PizzaFlavor[];

        setAllTraditionalPizzaFlavors(traditionalFlavors);
        setAllSpecialPizzaFlavors(specialFlavors);
        setAllDessertPizzaFlavors(dessertFlavors);

        // Fetch Simple Menu Items - FILTRO is_visible REATIVADO
        const { data: simpleItemsData, error: simpleItemsError } = await supabase
          .from('simple_menu_items')
          .select('*')
          .eq('is_visible', true)
          .order('name', { ascending: true });

        if (simpleItemsError) throw simpleItemsError;

        let drinks = simpleItemsData.filter(item => item.category === 'drink') as SimpleMenuItem[];
        const pastels = simpleItemsData.filter(item => item.category === 'pastel') as SimpleMenuItem[];
        const portions = simpleItemsData.filter(item => item.category === 'portion') as SimpleMenuItem[];
        const addOns = simpleItemsData.filter(item => item.category === 'add_on') as SimpleMenuItem[];

        // Separar o "Pastel Especial" e "Pastel Tradicional" dos outros pastéis
        const pastelEspecial = pastels.find(item => item.name === 'Pastel Especial');
        const pastelTradicional = pastels.find(item => item.name === 'Pastel Tradicional');
        const otherPastels = pastels.filter(item => item.name !== 'Pastel Especial' && item.name !== 'Pastel Tradicional');

        if (pastelEspecial) {
          setPastelEspecialItem(pastelEspecial);
          // Fetch sizes for "Pastel Especial"
          const { data: sizesData, error: sizesError } = await supabase
            .from('customizable_item_sizes')
            .select('*')
            .eq('item_id', pastelEspecial.id)
            .eq('is_visible', true)
            .order('price', { ascending: true });

          if (sizesError) {
            console.error("Erro ao carregar tamanhos do Pastel Especial:", sizesError);
            toast.error("Falha ao carregar tamanhos do Pastel Especial.");
          } else if (sizesData) {
            setPastelEspecialSizes(sizesData as CustomizableItemSize[]);
          }
        }

        // Lógica para Pastel Tradicional
        if (pastelTradicional) {
          setPastelTradicionalItem(pastelTradicional);
          // Fetch sizes for "Pastel Tradicional"
          const { data: sizesData, error: sizesError } = await supabase
            .from('customizable_item_sizes')
            .select('*')
            .eq('item_id', pastelTradicional.id)
            .eq('is_visible', true)
            .order('price', { ascending: true });

          if (sizesError) {
            console.error("Erro ao carregar tamanhos do Pastel Tradicional:", sizesError);
            toast.error("Falha ao carregar tamanhos do Pastel Tradicional.");
          } else if (sizesData) {
            setPastelTradicionalSizes(sizesData as CustomizableItemSize[]);
          }
        }

        // Lógica para Batata Frita
        const batataFrita = portions.find(item => item.name === 'Batata Frita');
        const otherPortions = portions.filter(item => item.name !== 'Batata Frita');

        if (batataFrita) {
          setBatataFritaItem(batataFrita);
          const { data: sizesData, error: sizesError } = await supabase
            .from('customizable_item_sizes')
            .select('*')
            .eq('item_id', batataFrita.id)
            .eq('is_visible', true)
            .order('price', { ascending: true });

          if (sizesError) {
            console.error("Erro ao carregar tamanhos da Batata Frita:", sizesError);
            toast.error("Falha ao carregar tamanhos da Batata Frita.");
          } else if (sizesData) {
            setBatataFritaSizes(sizesData as CustomizableItemSize[]);
          }
        }

        // Lógica para Água
        const aguaBaseItem = drinks.find(item => item.name === 'Água');
        // Filtrar as águas antigas da lista de bebidas
        drinks = drinks.filter(item => item.name !== 'Água' && item.name !== 'Água com Gás' && item.name !== 'Água sem Gás');

        if (aguaBaseItem) {
          setAguaItem(aguaBaseItem);
          const { data: sizesData, error: sizesError } = await supabase
            .from('customizable_item_sizes')
            .select('*')
            .eq('item_id', aguaBaseItem.id)
            .eq('is_visible', true)
            .order('price', { ascending: true });

          if (sizesError) {
            console.error("Erro ao carregar tamanhos da Água:", sizesError);
            toast.error("Falha ao carregar tamanhos da Água.");
          } else if (sizesData) {
            setAguaSizes(sizesData as CustomizableItemSize[]);
          }
        }

        // Lógica para Coca-Cola
        const cocaColaBaseItem = drinks.find(item => item.name === 'Coca-Cola');
        // Filtrar todas as Coca-Colas da lista de bebidas
        drinks = drinks.filter(item => !item.name.toLowerCase().includes('coca-cola'));

        if (cocaColaBaseItem) {
          setCocaColaItem(cocaColaBaseItem);
          const { data: sizesData, error: sizesError } = await supabase
            .from('customizable_item_sizes')
            .select('*')
            .eq('item_id', cocaColaBaseItem.id)
            .eq('is_visible', true)
            .order('price', { ascending: true });

          if (sizesError) {
            console.error("Erro ao carregar tamanhos da Coca-Cola:", sizesError);
            toast.error("Falha ao carregar tamanhos da Coca-Cola.");
          } else if (sizesData) {
            setCocaColaSizes(sizesData as CustomizableItemSize[]);
          }
        }

        // NOVA Lógica para Guaraná Antarctica
        const guaranaBaseItem = drinks.find(item => item.name === 'Guaraná Antarctica');
        // Filtrar todos os Guaranás Antarctica da lista de bebidas
        drinks = drinks.filter(item => !item.name.toLowerCase().includes('guaraná antarctica'));

        if (guaranaBaseItem) {
          setGuaranaItem(guaranaBaseItem);
          const { data: sizesData, error: sizesError } = await supabase
            .from('customizable_item_sizes')
            .select('*')
            .eq('item_id', guaranaBaseItem.id)
            .eq('is_visible', true)
            .order('price', { ascending: true });

          if (sizesError) {
            console.error("Erro ao carregar tamanhos do Guaraná Antarctica:", sizesError);
            toast.error("Falha ao carregar tamanhos do Guaraná Antarctica.");
          } else if (sizesData) {
            setGuaranaSizes(sizesData as CustomizableItemSize[]);
          }
        }


        setAllPastels(otherPastels); // Apenas outros pastéis
        setAllDrinks(drinks); // Bebidas restantes (sem águas, coca-colas e guaranás)
        setAllPortions(otherPortions); // Apenas outras porções
        setAllAddOns(addOns);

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

  // Definições para resolver os erros de compilação
  const anyPizzaFlavorFiltered = filteredTraditionalPizzaFlavorsForDisplay.length > 0 || filteredSpecialPizzaFlavorsForDisplay.length > 0 || filteredDessertPizzaFlavorsForDisplay.length > 0;
  const anyOtherItemFiltered = filteredDrinksForDisplay.length > 0 || filteredPastelsForDisplay.length > 0 || filteredPortionsForDisplay.length > 0 || filteredAddOnsForDisplay.length > 0;
  
  const isPastelEspecialFiltered = pastelEspecialItem && pastelEspecialSizes.length > 0 && (searchTerm === '' || pastelEspecialItem.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const isPastelTradicionalFiltered = pastelTradicionalItem && pastelTradicionalSizes.length > 0 && (searchTerm === '' || pastelTradicionalItem.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const isBatataFritaFiltered = batataFritaItem && batataFritaSizes.length > 0 && (searchTerm === '' || batataFritaItem.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const isAguaFiltered = aguaItem && aguaSizes.length > 0 && (searchTerm === '' || aguaItem.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const isCocaColaFiltered = cocaColaItem && cocaColaSizes.length > 0 && (searchTerm === '' || cocaColaItem.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const isGuaranaFiltered = guaranaItem && guaranaSizes.length > 0 && (searchTerm === '' || guaranaItem.name.toLowerCase().includes(searchTerm.toLowerCase())); // Novo filtro para Guaraná

  const allItemsFiltered = anyPizzaFlavorFiltered || anyOtherItemFiltered || isPastelEspecialFiltered || isPastelTradicionalFiltered || isBatataFritaFiltered || isAguaFiltered || isCocaColaFiltered || isGuaranaFiltered; // Atualizado

  return (
    <div className="min-h-screen relative">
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

            {(searchTerm === '' || isPastelEspecialFiltered || isPastelTradicionalFiltered || filteredPastelsForDisplay.length > 0) && (
              <section id="pastels-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pastéis</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {/* Card para o Pastel Tradicional que abre o modal */}
                  {pastelTradicionalItem && pastelTradicionalSizes.length > 0 && (searchTerm === '' || pastelTradicionalItem.name.toLowerCase().includes(searchTerm.toLowerCase())) && (
                    <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsPastelTradicionalModalOpen(true)}>
                      <CardHeader className="p-0">
                        <img src={pastelTradicionalItem.image} alt={pastelTradicionalItem.name} className="w-full h-48 object-cover" />
                      </CardHeader>
                      <CardContent className="p-4">
                        <CardTitle className="text-xl font-semibold mb-2">{pastelTradicionalItem.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          {pastelTradicionalItem.description}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Card para o Pastel Especial que abre o modal */}
                  {pastelEspecialItem && pastelEspecialSizes.length > 0 && (searchTerm === '' || pastelEspecialItem.name.toLowerCase().includes(searchTerm.toLowerCase())) && (
                    <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsPastelEspecialModalOpen(true)}>
                      <CardHeader className="p-0">
                        <img src={pastelEspecialItem.image} alt={pastelEspecialItem.name} className="w-full h-48 object-cover" />
                      </CardHeader>
                      <CardContent className="p-4">
                        <CardTitle className="text-xl font-semibold mb-2">{pastelEspecialItem.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          {pastelEspecialItem.description}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Outros pastéis */}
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

            {(searchTerm === '' || isBatataFritaFiltered || filteredPortionsForDisplay.length > 0) && (
              <section id="portions-section" className="mb-12">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Porções</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {/* Card para a Batata Frita que abre o modal */}
                  {batataFritaItem && batataFritaSizes.length > 0 && (searchTerm === '' || batataFritaItem.name.toLowerCase().includes(searchTerm.toLowerCase())) && (
                    <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsBatataFritaModalOpen(true)}>
                      <CardHeader className="p-0">
                        <img src={batataFritaItem.image} alt={batataFritaItem.name} className="w-full h-48 object-cover" />
                      </CardHeader>
                      <CardContent className="p-4">
                        <CardTitle className="text-xl font-semibold mb-2">{batataFritaItem.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          {batataFritaItem.description}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Outras porções */}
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

            {(searchTerm === '' || isAguaFiltered || isCocaColaFiltered || isGuaranaFiltered || filteredDrinksForDisplay.length > 0) && (
              <section id="drinks-section">
                <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Bebidas</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {/* Card para a Água que abre o modal */}
                  {aguaItem && aguaSizes.length > 0 && (searchTerm === '' || aguaItem.name.toLowerCase().includes(searchTerm.toLowerCase())) && (
                    <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsAguaModalOpen(true)}>
                      <CardHeader className="p-0">
                        <img src={aguaItem.image} alt={aguaItem.name} className="w-full h-48 object-cover" />
                      </CardHeader>
                      <CardContent className="p-4">
                        <CardTitle className="text-xl font-semibold mb-2">{aguaItem.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          {aguaItem.description}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Card para a Coca-Cola que abre o modal */}
                  {cocaColaItem && cocaColaSizes.length > 0 && (searchTerm === '' || cocaColaItem.name.toLowerCase().includes(searchTerm.toLowerCase())) && (
                    <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsCocaColaModalOpen(true)}>
                      <CardHeader className="p-0">
                        <img src={cocaColaItem.image} alt={cocaColaItem.name} className="w-full h-48 object-cover" />
                      </CardHeader>
                      <CardContent className="p-4">
                        <CardTitle className="text-xl font-semibold mb-2">{cocaColaItem.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          {cocaColaItem.description}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* NOVO Card para o Guaraná Antarctica que abre o modal */}
                  {guaranaItem && guaranaSizes.length > 0 && (searchTerm === '' || guaranaItem.name.toLowerCase().includes(searchTerm.toLowerCase())) && (
                    <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsGuaranaModalOpen(true)}>
                      <CardHeader className="p-0">
                        <img src={guaranaItem.image} alt={guaranaItem.name} className="w-full h-48 object-cover" />
                      </CardHeader>
                      <CardContent className="p-4">
                        <CardTitle className="text-xl font-semibold mb-2">{guaranaItem.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          {guaranaItem.description}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Outras bebidas */}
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

      {pastelEspecialItem && (
        <CustomizableSimpleItemModal
          isOpen={isPastelEspecialModalOpen}
          onClose={() => setIsPastelEspecialModalOpen(false)}
          item={pastelEspecialItem}
          sizes={pastelEspecialSizes}
        />
      )}

      {pastelTradicionalItem && (
        <CustomizableSimpleItemModal
          isOpen={isPastelTradicionalModalOpen}
          onClose={() => setIsPastelTradicionalModalOpen(false)}
          item={pastelTradicionalItem}
          sizes={pastelTradicionalSizes}
        />
      )}

      {batataFritaItem && (
        <CustomizableSimpleItemModal
          isOpen={isBatataFritaModalOpen}
          onClose={() => setIsBatataFritaModalOpen(false)}
          item={batataFritaItem}
          sizes={batataFritaSizes}
        />
      )}

      {aguaItem && (
        <CustomizableSimpleItemModal
          isOpen={isAguaModalOpen}
          onClose={() => setIsAguaModalOpen(false)}
          item={aguaItem}
          sizes={aguaSizes}
        />
      )}

      {cocaColaItem && (
        <CustomizableSimpleItemModal
          isOpen={isCocaColaModalOpen}
          onClose={() => setIsCocaColaModalOpen(false)}
          item={cocaColaItem}
          sizes={cocaColaSizes}
        />
      )}

      {guaranaItem && (
        <CustomizableSimpleItemModal
          isOpen={isGuaranaModalOpen}
          onClose={() => setIsGuaranaModalOpen(false)}
          item={guaranaItem}
          sizes={guaranaSizes}
        />
      )}
    </div>
  );
};

export default Index;