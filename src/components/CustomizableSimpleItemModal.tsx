"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

interface CustomizableItemSize {
  id: string;
  size_name: string;
  price: number;
  description?: string;
}

interface CustomizableSimpleItem {
  id: string;
  name: string;
  description?: string;
  image: string;
  category: string;
}

interface CustomizableSimpleItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: CustomizableSimpleItem;
  sizes: CustomizableItemSize[];
}

const CustomizableSimpleItemModal = ({
  isOpen,
  onClose,
  item,
  sizes,
}: CustomizableSimpleItemModalProps) => {
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState<CustomizableItemSize | undefined>(sizes[0]);

  useEffect(() => {
    if (isOpen && sizes.length > 0) {
      setSelectedSize(sizes[0]); // Default to the first size when modal opens
    }
  }, [isOpen, sizes]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Por favor, selecione um tamanho.");
      return;
    }

    addToCart({
      id: item.id,
      name: item.name,
      description: selectedSize.description || item.description, // Use size-specific description if available
      price: selectedSize.price, // This price will be overridden by selectedSizeOption.price in CartContext
      image: item.image,
      selectedSizeOption: { // This will be a new property for simple customizable items
        size: selectedSize.size_name,
        price: selectedSize.price,
        maxFlavors: 1, // Not applicable for simple items, but needed for type compatibility if we reuse PizzaSizeOption
      },
    });
    onClose();
  };

  const currentPrice = selectedSize?.price || 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Personalizar {item.name}</DialogTitle>
        </DialogHeader>
        <Separator />
        <div className="grid gap-4 py-4 flex-grow overflow-y-auto pr-4">
          {/* Tamanho do Item */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="size" className="text-right">
              Tamanho
            </Label>
            <Select
              onValueChange={(value) => {
                const chosenSize = sizes.find((s) => s.size_name === value);
                setSelectedSize(chosenSize);
              }}
              value={selectedSize?.size_name || ''}
            >
              <SelectTrigger id="size" className="col-span-3">
                <SelectValue placeholder="Selecione o tamanho" />
              </SelectTrigger>
              <SelectContent>
                {sizes.map((sizeOption) => (
                  <SelectItem key={sizeOption.id} value={sizeOption.size_name}>
                    {sizeOption.size_name} - R$ {sizeOption.price.toFixed(2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedSize?.description && (
            <div className="col-span-4 text-sm text-muted-foreground text-center">
              {selectedSize.description}
            </div>
          )}
        </div>
        <DialogFooter className="flex flex-col gap-2 pt-4">
          <div className="flex justify-between font-bold text-lg">
            <span>Preço Total:</span>
            <span>R$ {currentPrice.toFixed(2)}</span>
          </div>
          <Button onClick={handleAddToCart} className="w-full" disabled={!selectedSize}>
            Adicionar ao Carrinho
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomizableSimpleItemModal;