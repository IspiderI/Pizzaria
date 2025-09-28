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
    image: "https://images.unsplash.com/photo-1574126154517-d1e0d89ef098?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "2",
    name: "Pizza Calabresa",
    description: "Molho de tomate, mussarela, calabresa fatiada e cebola.",
    price: 50.00,
    image: "https://images.unsplash.com/photo-1628840042765-356c62f2f684?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "3",
    name: "Pizza Frango com Catupiry",
    description: "Molho de tomate, mussarela, frango desfiado e catupiry.",
    price: 55.00,
    image: "https://images.unsplash.com/photo-1594007654729-407edc19256f?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "4",
    name: "Pizza Portuguesa",
    description: "Molho de tomate, mussarela, presunto, ovos, cebola e azeitonas.",
    price: 58.00,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a04229?q=80&w=1980&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "5",
    name: "Pizza Quatro Queijos",
    description: "Molho de tomate, mussarela, provolone, parmesão e gorgonzola.",
    price: 60.00,
    image: "https://images.unsplash.com/photo-1617470710607-f40121517c86?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "6",
    name: "Pizza Pepperoni",
    description: "Molho de tomate, mussarela e pepperoni.",
    price: 52.00,
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "7",
    name: "Pizza Baiana",
    description: "Molho de tomate, mussarela, calabresa moída, pimenta e cebola.",
    price: 53.00,
    image: "https://images.unsplash.com/photo-1590947132387-d89e1c6b7021?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "8",
    name: "Pizza Atum",
    description: "Molho de tomate, mussarela, atum sólido e cebola.",
    price: 56.00,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "9",
    name: "Pizza Bacon",
    description: "Molho de tomate, mussarela e fatias crocantes de bacon.",
    price: 54.00,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a04229?q=80&w=1980&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "10",
    name: "Pizza Brócolis com Bacon",
    description: "Molho de tomate, mussarela, brócolis e bacon.",
    price: 57.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "11",
    name: "Pizza Vegetariana",
    description: "Molho de tomate, mussarela, pimentão, cebola, azeitona e champignon.",
    price: 55.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "12",
    name: "Pizza Rúcula com Tomate Seco",
    description: "Molho de tomate, mussarela, rúcula fresca e tomate seco.",
    price: 59.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "13",
    name: "Pizza Camarão",
    description: "Molho de tomate, mussarela e camarões selecionados.",
    price: 70.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "14",
    name: "Pizza Strogonoff de Carne",
    description: "Molho de tomate, mussarela, strogonoff de carne e batata palha.",
    price: 62.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "15",
    name: "Pizza Strogonoff de Frango",
    description: "Molho de tomate, mussarela, strogonoff de frango e batata palha.",
    price: 60.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "16",
    name: "Pizza Romeu e Julieta",
    description: "Mussarela, goiabada e queijo catupiry.",
    price: 50.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "17",
    name: "Pizza Chocolate com Morango",
    description: "Chocolate ao leite e morangos frescos.",
    price: 58.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "18",
    name: "Pizza Banana com Canela",
    description: "Mussarela, banana fatiada, açúcar e canela.",
    price: 48.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "19",
    name: "Pizza Doce de Leite com Coco",
    description: "Doce de leite cremoso e coco ralado.",
    price: 52.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "20",
    name: "Pizza Mexicana",
    description: "Molho de tomate, mussarela, carne moída, pimentão, cebola e pimenta jalapeño.",
    price: 63.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "21",
    name: "Pizza Siciliana",
    description: "Molho de tomate, mussarela, champignon, bacon e azeitonas.",
    price: 57.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "22",
    name: "Pizza Americana",
    description: "Molho de tomate, mussarela, presunto, bacon e ovos.",
    price: 59.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "23",
    name: "Pizza Carbonara",
    description: "Molho branco, mussarela, bacon, ovos e parmesão.",
    price: 61.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "24",
    name: "Pizza Peito de Peru com Cream Cheese",
    description: "Molho de tomate, mussarela, peito de peru e cream cheese.",
    price: 60.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "25",
    name: "Pizza Alho e Óleo",
    description: "Molho de tomate, mussarela, alho frito e azeite.",
    price: 48.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "26",
    name: "Pizza Escarola",
    description: "Molho de tomate, mussarela, escarola refogada e bacon.",
    price: 54.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "27",
    name: "Pizza Palmito",
    description: "Molho de tomate, mussarela e palmito picado.",
    price: 56.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "28",
    name: "Pizza Tomate Seco com Manjericão",
    description: "Molho de tomate, mussarela, tomate seco e manjericão fresco.",
    price: 58.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "29",
    name: "Pizza Milho com Bacon",
    description: "Molho de tomate, mussarela, milho e bacon crocante.",
    price: 55.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "30",
    name: "Pizza Filé Mignon com Cheddar",
    description: "Molho de tomate, mussarela, tiras de filé mignon e cheddar cremoso.",
    price: 75.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
];

const drinkMenu = [
  {
    id: "d1",
    name: "Coca-Cola Lata",
    price: 6.00,
    image: "https://images.unsplash.com/photo-1553456552-0b770770327e?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "d2",
    name: "Guaraná Antarctica Lata",
    price: 5.50,
    image: "https://images.unsplash.com/photo-1543253687-f1a119675329?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "d3",
    name: "Água Mineral sem Gás",
    price: 4.00,
    image: "https://images.unsplash.com/photo-1546484396-fb322f52d167?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "d4",
    name: "Cerveja Long Neck",
    price: 12.00,
    image: "https://images.unsplash.com/photo-1589156191108-e7b577970214?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
];

const promotionsMenu = [
  {
    id: "p1",
    name: "Combo Família",
    description: "1 Pizza Grande (qualquer sabor) + Coca-Cola 2L por R$ 75.00",
    price: 75.00,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Imagem de combo pizza + refri
  },
  {
    id: "p2",
    name: "Pizza do Dia",
    description: "Sabor especial do dia com 20% de desconto! Consulte o sabor.",
    price: 48.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Imagem de pizza em destaque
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
          <div className="flex items-center gap-2"> {/* Added a div to group sidebar and title */}
            <SidebarMenu onNavigate={handleNavigate} /> {/* Sidebar menu */}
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
          <section id="promotions-section" className="mb-12"> {/* Added id */}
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
          <section id="pizzas-section" className="mb-12"> {/* Added id */}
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
          <section id="drinks-section"> {/* Added id */}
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