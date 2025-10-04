"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PizzaCustomizationModal from './PizzaCustomizationModal'; // Importar o modal

interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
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

interface MenuItemProps {
  pizzaCategoryName: string;
  availableFlavors: PizzaFlavor[];
  sizes: PizzaSizeOption[];
  borderOptions: PizzaBorderOption[];
  image: string;
}

const MenuItem = ({ pizzaCategoryName, availableFlavors, sizes, borderOptions, image }: MenuItemProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    console.log(`MenuItem para "${pizzaCategoryName}" recebeu sabores:`, availableFlavors);
  }, [availableFlavors, pizzaCategoryName]);

  return (
    <>
      <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300" onClick={() => setIsModalOpen(true)}>
        <CardHeader className="p-0">
          <img src={image} alt={pizzaCategoryName} className="w-full h-48 object-cover" />
        </CardHeader>
        <CardContent className="p-4">
          <CardTitle className="text-xl font-semibold mb-2">{pizzaCategoryName}</CardTitle>
          <p className="text-muted-foreground text-sm">
            Clique para personalizar sua pizza com os sabores disponíveis.
          </p>
        </CardContent>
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