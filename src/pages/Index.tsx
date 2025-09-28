"use client";

import React, { useState } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import MenuItem from "@/components/MenuItem";
import DrinkItem from "@/components/DrinkItem";
import CartSheet from "@/components/CartSheet";
import SidebarMenu from "@/components/SidebarMenu"; // Import SidebarMenu
import { Input } from "@/components/ui/input";
import { Menu } from "lucide-react"; // Import Menu icon

const pizzaMenu = [
  {
    id: "1",
    name: "Pizza Margherita",
    description: "Molho de tomate, mussarela e manjericão fresco.",
    price: 45.00,
    image: "https://picsum.photos/seed/pizza1/400/300",
  },
  {
    id: "2",
    name: "Pizza Calabresa",
    description: "Molho de tomate, mussarela, calabresa fatiada e cebola.",
    price: 50.00,
    image: "https://picsum.photos/seed/pizza2/400/300",
  },
  {
    id: "3",
    name: "Pizza Frango com Catupiry",
    description: "Molho de tomate, mussarela, frango desfiado e catupiry.",
    price: 55.00,
    image: "https://picsum.photos/seed/pizza3/400/300",
  },
  {
    id: "4",
    name: "Pizza Portuguesa",
    description: "Molho de tomate, mussarela, presunto, ovos, cebola e azeitonas.",
    price: 58.00,
    image: "https://picsum.photos/seed/pizza4/400/300",
  },
  {
    id: "5",
    name: "Pizza Quatro Queijos",
    description: "Molho de tomate, mussarela, provolone, parmesão e gorgonzola.",
    price: 60.00,
    image: "https://picsum.photos/seed/pizza5/400/300",
  },
  {
    id: "6",
    name: "Pizza Pepperoni",
    description: "Molho de tomate, mussarela e pepperoni.",
    price: 52.00,
    image: "https://picsum.photos/seed/pizza6/400/300",
  },
  {
    id: "7",
    name: "Pizza Baiana",
    description: "Molho de tomate, mussarela, calabresa moída, pimenta e cebola.",
    price: 53.00,
    image: "https://picsum.photos/seed/pizza7/400/300",
  },
  {
    id: "8",
    name: "Pizza Atum",
    description: "Molho de tomate, mussarela, atum sólido e cebola.",
    price: 56.00,
    image: "https://picsum.photos/seed/pizza8/400/300",
  },
  {
    id: "9",
    name: "Pizza Bacon",
    description: "Molho de tomate, mussarela e fatias crocantes de bacon.",
    price: 54.00,
    image: "https://picsum.photos/seed/pizza9/400/300",
  },
  {
    id: "10",
    name: "Pizza Brócolis com Bacon",
    description: "Molho de tomate, mussarela, brócolis e bacon.",
    price: 57.00,
    image: "https://picsum.photos/seed/pizza10/400/300",
  },
  {
    id: "11",
    name: "Pizza Vegetariana",
    description: "Molho de tomate, mussarela, pimentão, cebola, azeitona e champignon.",
    price: 55.00,
    image: "https://picsum.photos/seed/pizza11/400/300",
  },
  {
    id: "12",
    name: "Pizza Rúcula com Tomate Seco",
    description: "Molho de tomate, mussarela, rúcula fresca e tomate seco.",
    price: 59.00,
    image: "https://picsum.photos/seed/pizza12/400/300",
  },
  {
    id: "13",
    name: "Pizza Camarão",
    description: "Molho de tomate, mussarela e camarões selecionados.",
    price: 70.00,
    image: "https://picsum.photos/seed/pizza13/400/300",
  },
  {
    id: "14",
    name: "Pizza Strogonoff de Carne",
    description: "Molho de tomate, mussarela, strogonoff de carne e batata palha.",
    price: 62.00,
    image: "https://picsum.photos/seed/pizza14/400/300",
  },
  {
    id: "15",
    name: "Pizza Strogonoff de Frango",
    description: "Molho de tomate, mussarela, strogonoff de frango e batata palha.",
    price: 60.00,
    image: "https://picsum.photos/seed/pizza15/400/300",
  },
  {
    id: "16",
    name: "Pizza Romeu e Julieta",
    description: "Mussarela, goiabada e queijo catupiry.",
    price: 50.00,
    image: "https://picsum.photos/seed/pizza16/400/300",
  },
  {
    id: "17",
    name: "Pizza Chocolate com Morango",
    description: "Chocolate ao leite e morangos frescos.",
    price: 58.00,
    image: "https://picsum.photos/seed/pizza17/400/300",
  },
  {
    id: "18",
    name: "Pizza Banana com Canela",
    description: "Mussarela, banana fatiada, açúcar e canela.",
    price: 48.00,
    image: "https://picsum.photos/seed/pizza18/400/300",
  },
  {
    id: "19",
    name: "Pizza Doce de Leite com Coco",
    description: "Doce de leite cremoso e coco ralado.",
    price: 52.00,
    image: "https://picsum.photos/seed/pizza19/400/300",
  },
  {
    id: "20",
    name: "Pizza Mexicana",
    description: "Molho de tomate, mussarela, carne moída, pimentão, cebola e pimenta jalapeño.",
    price: 63.00,
    image: "https://picsum.photos/seed/pizza20/400/300",
  },
  {
    id: "21",
    name: "Pizza Siciliana",
    description: "Molho de tomate, mussarela, champignon, bacon e azeitonas.",
    price: 57.00,
    image: "https://picsum.photos/seed/pizza21/400/300",
  },
  {
    id: "22",
    name: "Pizza Americana",
    description: "Molho de tomate, mussarela, presunto, bacon e ovos.",
    price: 59.00,
    image: "https://picsum.photos/seed/pizza22/400/300",
  },
  {
    id: "23",
    name: "Pizza Carbonara",
    description: "Molho branco, mussarela, bacon, ovos e parmesão.",
    price: 61.00,
    image: "https://picsum.photos/seed/pizza23/400/300",
  },
  {
    id: "24",
    name: "Pizza Peito de Peru com Cream Cheese",
    description: "Molho de tomate, mussarela, peito de peru e cream cheese.",
    price: 60.00,
    image: "https://picsum.photos/seed/pizza24/400/300",
  },
  {
    id: "25",
    name: "Pizza Alho e Óleo",
    description: "Molho de tomate, mussarela, alho frito e azeite.",
    price: 48.00,
    image: "https://picsum.photos/seed/pizza25/400/300",
  },
  {
    id: "26",
    name: "Pizza Escarola",
    description: "Molho de tomate, mussarela, escarola refogada e bacon.",
    price: 54.00,
    image: "https://picsum.photos/seed/pizza26/400/300",
  },
  {
    id: "27",
    name: "Pizza Palmito",
    description: "Molho de tomate, mussarela e palmito picado.",
    price: 56.00,
    image: "https://picsum.photos/seed/pizza27/400/300",
  },
  {
    id: "28",
    name: "Pizza Tomate Seco com Manjericão",
    description: "Molho de tomate, mussarela, tomate seco e manjericão fresco.",
    price: 58.00,
    image: "https://picsum.photos/seed/pizza28/400/300",
  },
  {
    id: "29",
    name: "Pizza Milho com Bacon",
    description: "Molho de tomate, mussarela, milho e bacon crocante.",
    price: 55.00,
    image: "https://picsum.photos/seed/pizza29/400/300",
  },
  {
    id: "30",
    name: "Pizza Filé Mignon com Cheddar",
    description: "Molho de tomate, mussarela, tiras de filé mignon e cheddar cremoso.",
    price: 75.00,
    image: "https://picsum.photos/seed/pizza30/400/300",
  },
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
    description: "1 Pizza Grande (qualquer sabor) + Coca-Cola 2L por R$ 75.00",
    price: 75.00,
    image: "https://picsum.photos/seed/promo1/400/300",
  },
  {
    id: "p2",
    name: "Pizza do Dia",
    description: "Sabor especial do dia com 20% de desconto! Consulte o sabor.",
    price: 48.00,
    image: "https://picsum.photos/seed/promo2/400/300",
  },
];

const Index = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredPizzas = pizzaMenu.filter(pizza =>
    pizza.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pizza.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredDrinks = drinkMenu.filter(drink =>
    drink.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPromotions = promotionsMenu.filter(promo =>
    promo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    promo.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                  price={promo.price}
                  image={promo.image}
                />
              ))}
            </div>
          </section>
        )}

        {filteredPizzas.length > 0 && (
          <section id="pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPizzas.map((pizza) => (
                <MenuItem
                  key={pizza.id}
                  id={pizza.id}
                  name={pizza.name}
                  description={pizza.description}
                  price={pizza.price}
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

        {filteredPromotions.length === 0 && filteredPizzas.length === 0 && filteredDrinks.length === 0 && (
          <p className="text-center text-muted-foreground text-lg mt-10">Nenhum item encontrado para "{searchTerm}".</p>
        )}
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;