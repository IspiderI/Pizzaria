"use client";

import React, { useState } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import MenuItem from "@/components/MenuItem";
import DrinkItem from "@/components/DrinkItem";
import CartSheet from "@/components/CartSheet";
import SidebarMenu from "@/components/SidebarMenu";
import { Input } from "@/components/ui/input";
import { Menu } from "lucide-react";
import PastelItem from "@/components/PastelItem";
import PortionItem from "@/components/PortionItem";
import AddOnItem from "@/components/AddOnItem";

// Helper para criar objetos de pizza com tamanhos e preços padronizados
const createPizza = (idPrefix: string, name: string, description: string, basePrices: { broto: number, pequena: number, media: number, grande: number, familia: number }, imageSeed: string) => {
  return {
    id: `${idPrefix}-${name.toLowerCase().replace(/[\sçáàãâéèêíìîóòõôúùû]/g, '-').replace(/[^a-z0-9-]/g, '')}`, // Gerar ID mais robusto
    name,
    description,
    sizes: [
      { size: "Broto", price: basePrices.broto },
      { size: "Pequena", price: basePrices.pequena },
      { size: "Média", price: basePrices.media },
      { size: "Grande", price: basePrices.grande },
      { size: "Família", price: basePrices.familia },
    ],
    image: `https://picsum.photos/seed/${imageSeed}/400/300`,
  };
};

// Preços base para pizzas tradicionais (mantidos, pois não foram substituídos na imagem)
const traditionalPizzaPrices = { broto: 38.00, pequena: 46.00, media: 58.00, grande: 78.00, familia: 88.00 };
// Preços base para pizzas especiais
const specialPizzaPrices = { broto: 43.00, pequena: 53.00, media: 68.00, grande: 88.00, familia: 100.00 };
// Preços base para pizzas doces (usando os mesmos da especial por enquanto, pois não há indicação de preços diferentes por tamanho na imagem)
const dessertPizzaPrices = { broto: 43.00, pequena: 53.00, media: 68.00, grande: 88.00, familia: 100.00 };

const pizzaBorderOptions = [
  { name: "Sem Borda", price: 0.00 },
  { name: "Chocolate Preto", price: 12.00 },
  { name: "Chocolate Branco", price: 12.00 },
  { name: "Calabresa", price: 10.00 },
  { name: "Catupiry", price: 10.00 },
  { name: "Cheddar", price: 10.00 },
];


const traditionalPizzas = [
  createPizza("t", "Alho e Óleo", "Molho, Alho e Óleo, Mussarela e Orégano", traditionalPizzaPrices, "alho-oleo"),
  createPizza("t", "Frango Catupiry", "Molho, Mussarela, Catupiry ou Cheddar e Orégano", traditionalPizzaPrices, "frango-catupiry"),
  createPizza("t", "Calabresa Acebolada", "Molho, Mussarela, Calabresa, Cebola e Orégano", traditionalPizzaPrices, "calabresa-acebolada"),
  createPizza("t", "Mussarela", "Molho, Tomate e Mussarela", traditionalPizzaPrices, "mussarela"),
  createPizza("t", "Toscana", "Molho, Mussarela, Calabresa Moída, Manjericão, Orégano, Azeiteonas Pretas", traditionalPizzaPrices, "toscana"),
  createPizza("t", "Baiana", "Calabresa, Pimenta, Ovos, Cebola e Orégano", traditionalPizzaPrices, "baiana"),
  createPizza("t", "Alemã", "Mussarela, Bacon, Cebola e Salsa", traditionalPizzaPrices, "alema"),
  createPizza("t", "Frango", "Molho, Mussarela, Frango e Orégano", traditionalPizzaPrices, "frango"),
  createPizza("t", "Calabresa", "Molho, Mussarela, Calabresa, Catupiry ou Cheddar e Orégano", traditionalPizzaPrices, "calabresa"),
  createPizza("t", "Margarita", "Molho, Mussarela, Tomate, Manjericão e Orégano", traditionalPizzaPrices, "margarita"),
  createPizza("t", "Brócolis", "Molho, Mussarela, Brócolis, Catupiry e Orégano", traditionalPizzaPrices, "brocolis"),
  createPizza("t", "Portuguesa", "Molho, Mussarela, Presunto, Cebola, Ovo e Pimentão", traditionalPizzaPrices, "portuguesa"),
  createPizza("t", "Caipira", "Frango, Milho, Bacon e Mussarela", traditionalPizzaPrices, "caipira"),
  createPizza("t", "Lombo Defumado com Catupiry", "Mussarela, Lombo Defumado, Catupiry e Orégano", traditionalPizzaPrices, "lombo-defumado-catupiry"),
  createPizza("t", "Tomate Seco", "Mussarela, Tomate Seco e Orégano", traditionalPizzaPrices, "tomate-seco"),
  createPizza("t", "Amor Perfeito", "Frango, Presunto, Milho e Tomate", traditionalPizzaPrices, "amor-perfeito"),
  createPizza("t", "Nova Moda", "Mussarela, Lombo, Bacon e Cheddar", traditionalPizzaPrices, "nova-moda"),
  createPizza("t", "Canadense", "Mussarela, Lombo e Champignon", traditionalPizzaPrices, "canadense"),
  createPizza("t", "Palmito", "Mussarela, Palmito e Orégano", traditionalPizzaPrices, "palmito"),
  createPizza("t", "Londres", "Mussarela, Peito de Peru, Tomate Creme de Leite e Orégano", traditionalPizzaPrices, "londres"),
  createPizza("t", "Minas", "Mussarela, Bacon, Alho, Pimentão e Tomate", traditionalPizzaPrices, "minas"),
  createPizza("t", "A Moda do Chefe", "Frango, Bacon, Alcaparras, cebola e Mussarela", traditionalPizzaPrices, "moda-chefe"),
  createPizza("t", "Francesa", "Mussarela, Peito de Peru, Brócolis e Catupiry", traditionalPizzaPrices, "francesa"),
  createPizza("t", "Baiana Forte", "Mussarela, Calabresa, Ovo, Molho de Pimenta e Pimenta Calabresa", traditionalPizzaPrices, "baiana-forte"),
  createPizza("t", "Primavera", "Mussarela, Palmito, Milho Verde, Azeiteonas, Ervilha e Orégano", traditionalPizzaPrices, "primavera"),
  createPizza("t", "Havaiana", "Mussarela, Lombo, Abacaxi e Orégano", traditionalPizzaPrices, "havaiana"),
  createPizza("t", "Firenze", "Mussarela, Alho, Palmito e Peito de Peru", traditionalPizzaPrices, "firenze"),
  createPizza("t", "Grécia", "Mussarela, Bacon, Ovo, Parmesão e Orégano", traditionalPizzaPrices, "grecia"),
  createPizza("t", "Romanesca", "Mussarela, Presunto, Palmito, Ervilha Creme de Leite e Orégano", traditionalPizzaPrices, "romanesca"),
].map(pizza => ({ ...pizza, borderOptions: pizzaBorderOptions })); // Adicionar opções de borda

const specialPizzas = [
  createPizza("s", "Strogonoff de Carne", "Molho, Strogonoff de Carne, Champignon e Batata Palha", specialPizzaPrices, "strogonoff-carne"),
  createPizza("s", "Peperoni", "Mussarela, Peperoni e Orégano", specialPizzaPrices, "peperoni"),
  createPizza("s", "Blumenau", "Mussarela e Linguiça Blumenau", specialPizzaPrices, "blumenau"),
  createPizza("s", "Coração com Alho e Óleo", "Mussarela, Coração, Alho e Óleo e Orégano", specialPizzaPrices, "coracao-alho-oleo"),
  createPizza("s", "Coração com Cebola", "Mussarela, Coração, Cebola e Orégano", specialPizzaPrices, "coracao-cebola"),
  createPizza("s", "Gaúcha", "Mussarela, Filé, Molho, Cebola, Molho barbecue e Orégano", specialPizzaPrices, "gaucha"),
  createPizza("s", "Camarão", "Molho, Mussarela, Camarão, catupiry e orégano", specialPizzaPrices, "camarao"),
  createPizza("s", "Alho poró", "Molho, Mussarela, Tomate, Parmesão, Provolone, Alho Pró e Orégano", specialPizzaPrices, "alho-poro"),
  createPizza("s", "Strogonoff de Frango", "Molho, Strogonoff de Frango, Champignon e Batata Palha", specialPizzaPrices, "strogonoff-frango"),
  createPizza("s", "Atum", "Mussarela, Atum e Orégano", specialPizzaPrices, "atum"),
  createPizza("s", "4 Queijos com Bacon", "Molho, Mussarela, Parmesão, Provolone, Catupiry, Bacon e Orégano", specialPizzaPrices, "4-queijos-bacon"),
  createPizza("s", "4 Queijos", "Molho, Mussarela, Parmesão, Provolone, Catupiry e Orégano", specialPizzaPrices, "4-queijos"),
  createPizza("s", "5 Queijos", "Molho, Mussarela, Parmesão, Provolone, Gorgonzola, Catupiry e Orégano", specialPizzaPrices, "5-queijos"),
  createPizza("s", "6 Queijos", "Molho, Mussarela, Parmesão, Provolone, Catupiry, Cheddar, Gorgonzola e Orégano", specialPizzaPrices, "6-queijos"),
  createPizza("s", "Gorgonzola", "Molho, Mussarela, Lombo, Catupiry, Cebola, Bacon, Gorgonzola e Orégano", specialPizzaPrices, "gorgonzola"),
  createPizza("s", "7 Queijos", "Molho, 4 queijos provolone cheddar e cream cheese, Catupiry, orégano", specialPizzaPrices, "7-queijos"),
  createPizza("s", "Filé com cheddar", "Molho, Filé, mussarela, orégano e cheddar", specialPizzaPrices, "file-cheddar"),
  createPizza("s", "Filé 4 queijos", "Molho, Filé 4 queijos, orégano", specialPizzaPrices, "file-4-queijos"),
  createPizza("s", "Gauchesça", "Molho, mussarela, calabresa, frango, suíno, Filé, pimentão, orégano e batata frita", specialPizzaPrices, "gauchesa"),
  createPizza("s", "Troiana", "Molho, mussarela, cebola, parmesão, Bacon, cream cheese, tomate cereja, orégano", specialPizzaPrices, "troiana"),
  createPizza("s", "Camarão alho e óleo", "Molho, mussarela, alho e óleo, camarão", specialPizzaPrices, "camarao-alho-oleo"),
  createPizza("s", "Tomate seco", "Molho mussarela, tomate seco, Champion, Orégano", specialPizzaPrices, "tomate-seco-special"),
  createPizza("s", "Tomate seco com rúcula", "Molho ,mussarela, tomate seco ,rúcula,", specialPizzaPrices, "tomate-seco-rucula"),
  createPizza("s", "Atum acebolado", "Molho, mussarela, atum, cebola e orégano", specialPizzaPrices, "atum-acebolado"),
  createPizza("s", "Mexicana", "Molho , carne moída, pimenta calabresa, chedaar e doritos", specialPizzaPrices, "mexicana"),
  createPizza("s", "Entrevero", "Molho, mussarela, calabresa, frango, suíno, Filé, pimentão, e orégano", specialPizzaPrices, "entrevero"),
  createPizza("s", "Frango Especial", "Molho, mussarela, frango, catupiry, bacon, milho, alho e creme de leite", specialPizzaPrices, "frango-especial"),
  createPizza("s", "Strogonoff vegano", "Molho, mussarela. Strogonoff com brócolis, milho, palmito, champignon, orégano e batata palha", specialPizzaPrices, "strogonoff-vegano"),
  createPizza("s", "Borda Pãozinho", "Borda recheada com calabresa, ralada, presunto, mussarela, frango Catupiry. Acréscimo de R$ 25,00", specialPizzaPrices, "borda-paozinho"),
  createPizza("s", "A SUPER Queijo ao molho pesto", "Queijo ao molho pesto. Consultar Valores", specialPizzaPrices, "a-super-pesto"),
].map(pizza => ({ ...pizza, borderOptions: pizzaBorderOptions })); // Adicionar opções de borda

const dessertPizzas = [
  createPizza("d", "Confete", "Mussarela, Creme de Leite Chocolate Preto e Confete", dessertPizzaPrices, "confete"),
  createPizza("d", "2 Amores", "Mussarela, Creme de Leite e Chocolate Branco ou Preto", dessertPizzaPrices, "2-amores"),
  createPizza("d", "Charge", "Chocolate Preto e Amendoim", dessertPizzaPrices, "charge"),
  createPizza("d", "Banana especial", "Creme de leite, banana, leite condensado e chocolate (preto ou branco)", dessertPizzaPrices, "banana-especial"),
  createPizza("d", "Sensação", "Mussarela, Creme de Leite, Chocolate Branco ou Preto e Morango", dessertPizzaPrices, "sensacao"),
  createPizza("d", "Romeu e Julieta", "Mussarela, Goiabada", dessertPizzaPrices, "romeu-julieta-doce"),
  createPizza("d", "Sonho de Valsa", "Creme de leite, mussarela chocolate preto e bombom Sonho de Valsa", dessertPizzaPrices, "sonho-de-valsa"),
  createPizza("d", "Banana com Canela", "Mussarela, Creme de Leite Chocolate, Banana e Canela", dessertPizzaPrices, "banana-canela-doce"),
  createPizza("d", "Prestígio", "Chocolate Preto, Coco Ralado e Leite Condensado", dessertPizzaPrices, "prestigio"),
  createPizza("d", "Nutela", "Creme de leite, creme de avelã e morangos", dessertPizzaPrices, "nutela"),
  createPizza("d", "Ovo maltine", "Chocolate, ovo maltine", dessertPizzaPrices, "ovo-maltine"),
  createPizza("d", "Floresta negra", "Chocolate preto, Leite condensado e cerejas", dessertPizzaPrices, "floresta-negra"),
].map(pizza => ({ ...pizza, borderOptions: pizzaBorderOptions })); // Adicionar opções de borda

const drinkMenu = [
  {
    id: "d1",
    name: "Coca cola 2L",
    price: 15.00,
    image: "https://picsum.photos/seed/cocacola2l/200/200",
  },
  {
    id: "d2",
    name: "Guaraná 2L",
    price: 12.00,
    image: "https://picsum.photos/seed/guarana2l/200/200",
  },
  {
    id: "d3",
    name: "Coca 600ml",
    price: 8.50,
    image: "https://picsum.photos/seed/coca600ml/200/200",
  },
  {
    id: "d4",
    name: "Água 500ml c/s Gás",
    price: 4.00,
    image: "https://picsum.photos/seed/agua500ml/200/200",
  },
];

const pastelsMenu = [
  {
    id: "pa1",
    name: "Pastel Tradicional Pequeno",
    description: "15 cm. Sabores tradicionais.",
    price: 18.00,
    image: "https://picsum.photos/seed/pastel-trad-p/200/200",
  },
  {
    id: "pa2",
    name: "Pastel Tradicional Médio",
    description: "23 cm. Sabores tradicionais.",
    price: 22.00,
    image: "https://picsum.photos/seed/pastel-trad-m/200/200",
  },
  {
    id: "pa3",
    name: "Pastel Tradicional Grande",
    description: "28 cm. Sabores tradicionais.",
    price: 25.00,
    image: "https://picsum.photos/seed/pastel-trad-g/200/200",
  },
  {
    id: "pa4",
    name: "Pastel Especial Pequeno",
    description: "15 cm. Sabores especiais. Acréscimo de R$ 8,00.",
    price: 18.00 + 8.00,
    image: "https://picsum.photos/seed/pastel-esp-p/200/200",
  },
  {
    id: "pa5",
    name: "Pastel Especial Médio",
    description: "23 cm. Sabores especiais. Acréscimo de R$ 8,00.",
    price: 22.00 + 8.00,
    image: "https://picsum.photos/seed/pastel-esp-m/200/200",
  },
  {
    id: "pa6",
    name: "Pastel Especial Grande",
    description: "28 cm. Sabores especiais. Acréscimo de R$ 8,00.",
    price: 25.00 + 8.00,
    image: "https://picsum.photos/seed/pastel-esp-g/200/200",
  },
];

const portionsMenu = [
  {
    id: "po1",
    name: "Batata Pequena 200 gramas",
    description: "Acompanha queijo e Bacon.",
    price: 14.50,
    image: "https://picsum.photos/seed/batata-p/200/200",
  },
  {
    id: "po2",
    name: "Batata Média 400 gramas",
    description: "Acompanha queijo e Bacon.",
    price: 26.50,
    image: "https://picsum.photos/seed/batata-m/200/200",
  },
  {
    id: "po3",
    name: "Batata Grande 500 gramas",
    description: "Acompanha queijo e Bacon.",
    price: 35.00,
    image: "https://picsum.photos/seed/batata-g/200/200",
  },
];

const addOnsMenu = [
  { id: "ad1", name: "Catupiry", price: 12.00, image: "https://picsum.photos/seed/catupiry/100/100" },
  { id: "ad2", name: "Cheddar", price: 12.00, image: "https://picsum.photos/seed/cheddar/100/100" },
  { id: "ad3", name: "Goiabada", price: 12.00, image: "https://picsum.photos/seed/goiabada/100/100" },
  { id: "ad4", name: "Doce de leite", price: 12.00, image: "https://picsum.photos/seed/doce-leite/100/100" },
  { id: "ad5", name: "Cream cheese", price: 15.00, image: "https://picsum.photos/seed/cream-cheese/100/100" },
  { id: "ad6", name: "Mussarela", price: 15.00, image: "https://picsum.photos/seed/mussarela-add/100/100" },
  { id: "ad7", name: "Chocolate branco", price: 15.00, image: "https://picsum.photos/seed/choc-branco/100/100" },
  { id: "ad8", name: "Chocolate preto", price: 15.00, image: "https://picsum.photos/seed/choc-preto/100/100" },
];

const Index = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredTraditionalPizzas = traditionalPizzas.filter(pizza =>
    pizza.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pizza.description && pizza.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredSpecialPizzas = specialPizzas.filter(pizza =>
    pizza.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pizza.description && pizza.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredDessertPizzas = dessertPizzas.filter(pizza =>
    pizza.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pizza.description && pizza.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredDrinks = drinkMenu.filter(drink =>
    drink.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPastels = pastelsMenu.filter(pastel =>
    pastel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pastel.description && pastel.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredPortions = portionsMenu.filter(portion =>
    portion.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (portion.description && portion.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredAddOns = addOnsMenu.filter(addOn =>
    addOn.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const allItemsFiltered = filteredTraditionalPizzas.length > 0 || filteredSpecialPizzas.length > 0 ||
                           filteredDessertPizzas.length > 0 || filteredDrinks.length > 0 ||
                           filteredPastels.length > 0 || filteredPortions.length > 0 ||
                           filteredAddOns.length > 0;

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

        {filteredTraditionalPizzas.length > 0 && (
          <section id="traditional-pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Tradicionais</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTraditionalPizzas.map((pizza) => (
                <MenuItem
                  key={pizza.id}
                  id={pizza.id}
                  name={pizza.name}
                  description={pizza.description}
                  sizes={pizza.sizes}
                  borderOptions={pizza.borderOptions}
                  image={pizza.image}
                />
              ))}
            </div>
          </section>
        )}

        {filteredSpecialPizzas.length > 0 && (
          <section id="special-pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Especiais</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredSpecialPizzas.map((pizza) => (
                <MenuItem
                  key={pizza.id}
                  id={pizza.id}
                  name={pizza.name}
                  description={pizza.description}
                  sizes={pizza.sizes}
                  borderOptions={pizza.borderOptions}
                  image={pizza.image}
                />
              ))}
            </div>
          </section>
        )}

        {filteredDessertPizzas.length > 0 && (
          <section id="dessert-pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Doces</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDessertPizzas.map((pizza) => (
                <MenuItem
                  key={pizza.id}
                  id={pizza.id}
                  name={pizza.name}
                  description={pizza.description}
                  sizes={pizza.sizes}
                  borderOptions={pizza.borderOptions}
                  image={pizza.image}
                />
              ))}
            </div>
          </section>
        )}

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
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;