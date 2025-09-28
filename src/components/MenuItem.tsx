"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PizzaSizeOption {
  size: string;
  price: number;
}

interface PizzaBorderOption {
  name: string;
  price: number;
}

interface MenuItemProps {
  id: string;
  name: string;
  description?: string;
  price?: number; // Preço opcional para itens que não são pizza
  sizes?: PizzaSizeOption[]; // Array de tamanhos para pizzas
  borderOptions?: PizzaBorderOption[]; // Array de opções de borda para pizzas
  image: string;
}

const MenuItem = ({ id, name, description, price, sizes, borderOptions, image }: MenuItemProps) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<PizzaSizeOption | undefined>(
    sizes && sizes.length > 0 ? sizes[0] : undefined
  );
  const [selectedBorder, setSelectedBorder] = useState<PizzaBorderOption | undefined>(
    borderOptions && borderOptions.length > 0 ? borderOptions[0] : undefined
  );

  // Atualiza o tamanho selecionado se as props de tamanhos mudarem
  useEffect(() => {
    if (sizes && sizes.length > 0 && !selectedSize) {
      setSelectedSize(sizes[0]);
    }
  }, [sizes, selectedSize]);

  // Atualiza a borda selecionada se as props de bordas mudarem
  useEffect(() => {
    if (borderOptions && borderOptions.length > 0 && !selectedBorder) {
      setSelectedBorder(borderOptions[0]);
    }
  }, [borderOptions, selectedBorder]);

  const handleAddToCart = () => {
    if (sizes && selectedSize) {
      // É uma pizza com tamanhos e bordas
      addToCart({ id, name, description, image, sizes, borderOptions }, selectedSize, selectedBorder);
    } else if (price !== undefined) {
      // É um item com preço fixo (como bebida ou promoção)
      addToCart({ id, name, description, image, price });
    }
  };

  const basePrice = selectedSize ? selectedSize.price : (price !== undefined ? price : 0);
  const borderPrice = selectedBorder ? selectedBorder.price : 0;
  const displayPrice = basePrice + borderPrice;

  return (
    <Card className="w-full max-w-sm overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0">
        <img src={image} alt={name} className="w-full h-48 object-cover" />
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl font-semibold mb-2">{name}</CardTitle>
        {description && <p className="text-sm text-muted-foreground mb-4 h-12 overflow-hidden">{description}</p>}
        {sizes && sizes.length > 0 && (
          <div className="mb-4">
            <Select
              onValueChange={(value) => {
                const chosenSize = sizes.find(s => s.size === value);
                setSelectedSize(chosenSize);
              }}
              value={selectedSize?.size || ''}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o tamanho" />
              </SelectTrigger>
              <SelectContent>
                {sizes.map((sizeOption) => (
                  <SelectItem key={sizeOption.size} value={sizeOption.size}>
                    {sizeOption.size} - R$ {sizeOption.price.toFixed(2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {borderOptions && borderOptions.length > 0 && (
          <div className="mb-4">
            <Select
              onValueChange={(value) => {
                const chosenBorder = borderOptions.find(b => b.name === value);
                setSelectedBorder(chosenBorder);
              }}
              value={selectedBorder?.name || ''}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione a borda" />
              </SelectTrigger>
              <SelectContent>
                {borderOptions.map((borderOption) => (
                  <SelectItem key={borderOption.name} value={borderOption.name}>
                    {borderOption.name} {borderOption.price > 0 ? `- R$ ${borderOption.price.toFixed(2)}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <p className="text-lg font-bold text-primary">R$ {displayPrice.toFixed(2)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" onClick={handleAddToCart} disabled={sizes && !selectedSize}>
          Adicionar ao Carrinho
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MenuItem;