"use client";

import React, { useState } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import MenuItem from "@/components/MenuItem";
import DrinkItem from "@/components/DrinkItem";
import CartSheet from "@/components/CartSheet";
import SidebarMenu from "@/components/SidebarMenu";
import { Input } from "@/components/ui/input";
import { Menu } from "lucide-react";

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

// Preços base para pizzas tradicionais
const traditionalPizzaPrices = { broto: 38.00, pequena: 46.00, media: 58.00, grande: 78.00, familia: 88.00 };
// Preços base para pizzas especiais
const specialPizzaPrices = { broto: 43.00, pequena: 53.00, media: 68.00, grande: 88.00, familia: 100.00 };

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
];

const specialPizzas = [
  createPizza("s", "Siciliana", "Molho, mussarela, bacon, provolone, palmito e champignon", specialPizzaPrices, "siciliana"),
  createPizza("s", "Super", "Molho, mussarela, presunto, palmito, champignon, cebola e lombo", specialPizzaPrices, "super"),
  createPizza("s", "Bolonhesa", "Molho, mussarela, carne moída, tomate cereja", specialPizzaPrices, "bolonhesa"),
  createPizza("s", "Bolonhesa com ovos", "Molho, mussarela, carne moída, ovos, orégano", specialPizzaPrices, "bolonhesa-ovos"),
  createPizza("s", "Moda pizzaiola", "Molho, mussarela, lombo, goiabada, orégano", specialPizzaPrices, "moda-pizzaiola"),
  createPizza("s", "Abobrinha", "Molho muçarela, abobrinha, tomate, orégano", specialPizzaPrices, "abobrinha"),
  createPizza("s", "Abobrinha com Bacon", "Molho, mussarela Abobrinha, Bacon, orégano", specialPizzaPrices, "abobrinha-bacon"),
  createPizza("s", "Brócolis especial", "Molho, mussarela, tomate, brócolis, Bacon, catupiry, orégano", specialPizzaPrices, "brocolis-especial"),
  createPizza("s", "Da casa", "Molho, mussarela, presunto, tomate, cebola, orégano", specialPizzaPrices, "da-casa"),
  createPizza("s", "Venezuela", "Molho, mussarela, calabresa, cebola, champiom, azeitonas, milho, orégano", specialPizzaPrices, "venezuela"),
  createPizza("s", "Paraguai", "Molho, mussarela, presunto, calabresa, palmito, tomate, ervilha, orégano", specialPizzaPrices, "paraguai"),
  createPizza("s", "Frangolito", "Molho, mussarela, frango, Bacon, parmesão, pimentão, orégano", specialPizzaPrices, "frangolito"),
  createPizza("s", "Lombo com cebola", "Molho, mussarela, lombo cebola, orégano", specialPizzaPrices, "lombo-cebola"),
  createPizza("s", "Calabresa acebolada Especial", "Molho, mussarela, calabresa, cebola, orégano", specialPizzaPrices, "calabresa-acebolada-special"), // Renomeado para evitar conflito de ID e indicar que é uma versão especial
  createPizza("s", "Ovobresa", "Molho, calabresa, ovo cebola, mussarela", specialPizzaPrices, "ovobresa"),
  createPizza("s", "Banana com Bacon", "Molho, mussarela, banana, Bacon.", specialPizzaPrices, "banana-bacon"),
  createPizza("s", "Do cowboy", "Molho, mussarela, palmito, cebola, Bacon, parmesão, tomate, creme de leite, orégano", specialPizzaPrices, "do-cowboy"),
  createPizza("s", "Croocante", "Molho, mussarela, Bacon e batata palha", specialPizzaPrices, "croocante"),
];

const drinkMenu = [
  {
    id: "d1",
    name: "Coca-Cola Lata",
    price: 6.00,
    image: "https://picsum.photos/seed/drink1/200/200",
  },
  {
    id: "d2",
    name: "Guaraná Antarctica Lata",
    price: 5.50,
    image: "https://picsum.photos/seed/drink2/200/200",
  },
  {
    id: "d3",
    name: "Água Mineral sem Gás",
    price: 4.00,
    image: "https://picsum.photos/seed/drink3/200/200",
  },
  {
    id: "d4",
    name: "Cerveja Long Neck",
    price: 12.00,
    image: "https://picsum.photos/seed/drink4/200/200",
  },
];

const promotionsMenu = [
  {
    id: "p1",
    name: "Combo Família",
    description: "1 Pizza (qualquer sabor) + Coca-Cola 2L. Escolha o tamanho da pizza!",
    sizes: [
      { size: "Pequena", price: 60.00 },
      { size: "Média", price: 68.00 },
      { size: "Grande", price: 75.00 },
      { size: "Família", price: 85.00 }, // Ajustado para ter preço de família
    ],
    image: "https://picsum.photos/seed/promo1/400/300",
  },
  {
    id: "p2",
    name: "Pizza do Dia",
    description: "Sabor especial do dia com 20% de desconto! Consulte o sabor.",
    sizes: [
      { size: "Broto", price: 30.40 }, // 20% off de 38.00
      { size: "Pequena", price: 36.80 }, // 20% off de 46.00
      { size: "Média", price: 46.40 }, // 20% off de 58.00
      { size: "Grande", price: 62.40 }, // 20% off de 78.00
      { size: "Família", price: 70.40 }, // 20% off de 88.00
    ],
    image: "https://picsum.photos/seed/promo2/400/300",
  },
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

  const filteredDrinks = drinkMenu.filter(drink =>
    drink.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPromotions = promotionsMenu.filter(promo =>
    promo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (promo.description && promo.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const allPizzasFiltered = filteredTraditionalPizzas.length > 0 || filteredSpecialPizzas.length > 0;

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

        {filteredPromotions.length > 0 && (
          <section id="promotions-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Promoções</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPromotions.map((promo) => (
                <MenuItem
                  key={promo.id}
                  id={promo.id}
                  name={promo.name}
                  description={promo.description}
                  // Removido price={promo.price} pois promoções com 'sizes' não têm 'price' no nível superior
                  sizes={promo.sizes}
                  image={promo.image}
                />
              ))}
            </div>
          </section>
        )}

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
                  image={pizza.image}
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

        {filteredPromotions.length === 0 && !allPizzasFiltered && filteredDrinks.length === 0 && (
          <p className="text-center text-muted-foreground text-lg mt-10">Nenhum item encontrado para "{searchTerm}".</p>
        )}
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;