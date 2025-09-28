"use client";

import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";

interface AddOnItemProps {
  id: string;
  name: string;
  price: number;
  image: string;
}

const AddOnItem = ({ id, name, price, image }: AddOnItemProps) => {
  const { addToCart } = useCart();

  return (
    <Card className="w-full max-w-sm overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0">
        <img src={image} alt={name} className="w-full h-48 object-cover" />
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl font-semibold mb-2">{name}</CardTitle>
        <p className="text-lg font-bold text-primary">R$ {price.toFixed(2)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" onClick={() => addToCart({ id, name, price, image })}>
          Adicionar ao Carrinho
        </Button>
      </CardFooter>
    </Card>
  );
};

export default AddOnItem;