"use client";

import { MadeWithDyad } from "@/components/made-with-dyad";
import MenuItem from "@/components/MenuItem";
import DrinkItem from "@/components/DrinkItem"; // Import the new DrinkItem component
import CartSheet from "@/components/CartSheet";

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
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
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
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    id: "8",
    name: "Pizza Atum",
    description: "Molho de tomate, mussarela, atum sólido e cebola.",
    price: 56.00,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a47?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
];

const drinkMenu = [
  {
    id: "d1",
    name: "Coca-Cola Lata",
    price: 6.00,
    image: "https://images.unsplash.com/photo-1625861000000-000000000000?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Placeholder image
  },
  {
    id: "d2",
    name: "Guaraná Antarctica Lata",
    price: 5.50,
    image: "https://images.unsplash.com/photo-1625861000000-000000000000?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Placeholder image
  },
  {
    id: "d3",
    name: "Água Mineral sem Gás",
    price: 4.00,
    image: "https://images.unsplash.com/photo-1625861000000-000000000000?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Placeholder image
  },
  {
    id: "d4",
    name: "Cerveja Long Neck",
    price: 12.00,
    image: "https://images.unsplash.com/photo-1625861000000-000000000000?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Placeholder image
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Pizzaria Dyad</h1>
          <CartSheet />
        </div>
      </header>

      <main className="container mx-auto p-4 py-8">
        <h2 className="text-4xl font-extrabold text-center mb-10 text-foreground">Nosso Cardápio Delicioso</h2>

        <section className="mb-12">
          <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {pizzaMenu.map((pizza) => (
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

        <section>
          <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Bebidas</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {drinkMenu.map((drink) => (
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
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;