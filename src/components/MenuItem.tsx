"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PizzaCustomizationModal from './PizzaCustomizationModal'; // Importar o novo modal

interface PizzaSizeOption {
  size: string;
  price: number;
  maxFlavors: number;
}

interface PizzaBorderOption {
  name: string;
  price: number;
}

interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
  image: string;
}

interface MenuItemProps {
  pizzaCategoryName: string; // ex: "Pizzas Tradicionais"
  availableFlavors: PizzaFlavor[];
  sizes: PizzaSizeOption[];
  borderOptions: PizzaBorderOption[];
  image: string; // Imagem para o card da categoria
}

const MenuItem = ({
  pizzaCategoryName,
  availableFlavors,
  sizes,
  borderOptions,
  image,
}: MenuItemProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Card
        className="w-full max-w-sm overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col cursor-pointer"
        onClick={() => setIsModalOpen(true)}
      >
        <CardHeader className="p-0">
          <img src={image} alt={pizzaCategoryName} className="w-full h-48 object-cover" />
        </CardHeader>
        <CardContent className="p-4 flex-grow">
          <CardTitle className="text-xl font-semibold mb-2">{pizzaCategoryName}</CardTitle>
          <p className="text-sm text-muted-foreground">
            Selecione o tamanho e até {sizes.reduce((max, s) => Math.max(max, s.maxFlavors), 0)} sabor{sizes.reduce((max, s) => Math.max(max, s.maxFlavors), 0) > 1 ? 'es' : ''}.
          </p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button className="w-full" onClick={(e) => { e.stopPropagation(); setIsModalOpen(true); }}>
            Personalizar Pizza
          </Button>
        </CardFooter>
      </Card>

      <PizzaCustomizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        pizzaCategoryName={pizzaCategoryName}
        availableFlavors={availableFlavors}
        sizes={sizes}
        borderOptions={borderOptions}
        baseImage={image}
      />
    </>
  );
};

export default MenuItem;