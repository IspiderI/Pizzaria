"use client";

import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from '@/context/CartContext';
import { toast } from 'sonner';

interface PortionItemProps {
  id: string;
  name: string;
  description?: string;
  price: number;
  image: string;
}

const PortionItem = ({ id, name, description, price, image }: PortionItemProps) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart({ id, name, description, price, image, quantity: 1 }); // Adicionado quantity: 1
    toast.success(`${name} adicionado ao carrinho!`);
  };

  return (
    <Card className="relative overflow-hidden group">
      <CardHeader className="p-0">
        <img src={image} alt={name} className="w-full h-48 object-cover" />
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="text-xl font-semibold mb-2">{name}</CardTitle>
        {description && <p className="text-muted-foreground text-sm mb-2">{description}</p>}
        <p className="text-lg font-bold text-primary">R$ {price.toFixed(2)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" onClick={handleAddToCart}>
          Adicionar ao Carrinho
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PortionItem;