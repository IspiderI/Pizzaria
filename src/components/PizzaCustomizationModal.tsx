"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useCart } from '@/context/CartContext';
import { toast } from 'sonner';
import { Plus, Minus } from 'lucide-react';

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

interface PizzaCustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  pizzaCategoryName: string;
  availableFlavors: PizzaFlavor[];
  sizes: PizzaSizeOption[];
  borderOptions: PizzaBorderOption[];
  image: string;
}

const PizzaCustomizationModal = ({
  isOpen,
  onClose,
  pizzaCategoryName,
  availableFlavors,
  sizes,
  borderOptions,
  image,
}: PizzaCustomizationModalProps) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<PizzaSizeOption | null>(null);
  const [selectedFlavors, setSelectedFlavors] = useState<PizzaFlavor[]>([]);
  const [selectedBorder, setSelectedBorder] = useState<PizzaBorderOption | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setSelectedSize(sizes[0] || null); // Seleciona o primeiro tamanho por padrão
      setSelectedFlavors([]);
      setSelectedBorder(borderOptions[0] || null); // Seleciona a primeira borda por padrão
      setQuantity(1);
    }
  }, [isOpen, sizes, borderOptions]);

  const handleFlavorToggle = (flavor: PizzaFlavor) => {
    setSelectedFlavors((prev) => {
      const isSelected = prev.some((f) => f.id === flavor.id);
      if (isSelected) {
        return prev.filter((f) => f.id !== flavor.id);
      } else {
        if (selectedSize && prev.length >= selectedSize.maxFlavors) {
          toast.error(`Você pode selecionar no máximo ${selectedSize.maxFlavors} sabores para este tamanho.`);
          return prev;
        }
        return [...prev, flavor];
      }
    });
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Por favor, selecione um tamanho de pizza.");
      return;
    }
    if (selectedFlavors.length === 0) {
      toast.error("Por favor, selecione pelo menos um sabor.");
      return;
    }

    const flavorNames = selectedFlavors.map(f => f.name);
    const itemDescription = `${selectedSize.size} - ${flavorNames.join(', ')}${selectedBorder && selectedBorder.name !== "Sem Borda" ? ` c/ Borda de ${selectedBorder.name}` : ''}`;

    const itemPrice = selectedSize.price + (selectedBorder ? selectedBorder.price : 0);

    addToCart({
      id: pizzaCategoryName.toLowerCase().replace(/\s/g, '-'), // Usar categoryName como id base
      name: pizzaCategoryName,
      image: image,
      selected_size: selectedSize.size,
      selected_flavors: flavorNames,
      selected_border: selectedBorder?.name,
      quantity: quantity,
      price: itemPrice,
      description: itemDescription,
    });
    toast.success(`${quantity}x ${pizzaCategoryName} adicionada ao carrinho!`);
    onClose();
  };

  const currentPrice = (selectedSize ? selectedSize.price : 0) + (selectedBorder ? selectedBorder.price : 0);
  const totalPrice = currentPrice * quantity;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Personalizar {pizzaCategoryName}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {image && (
            <img src={image} alt={pizzaCategoryName} className="w-full h-48 object-cover rounded-md mb-4" />
          )}

          {/* Seleção de Tamanho */}
          <div>
            <Label className="text-base font-semibold mb-2 block">Tamanho:</Label>
            <RadioGroup
              value={selectedSize?.size}
              onValueChange={(value) => setSelectedSize(sizes.find(s => s.size === value) || null)}
              className="grid grid-cols-2 gap-2"
            >
              {sizes.map((size) => (
                <div key={size.size} className="flex items-center space-x-2 p-2 border rounded-md">
                  <RadioGroupItem value={size.size} id={`size-${size.size}`} />
                  <Label htmlFor={`size-${size.size}`} className="flex-1 cursor-pointer">
                    <span className="font-medium">{size.size}</span>
                    <span className="text-muted-foreground ml-2">R$ {size.price.toFixed(2)}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Seleção de Sabores */}
          <div>
            <Label className="text-base font-semibold mb-2 block">
              Sabores ({selectedFlavors.length}/{selectedSize?.maxFlavors || 0}):
            </Label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2">
              {availableFlavors.map((flavor) => (
                <div key={flavor.id} className="flex items-center space-x-2 p-2 border rounded-md">
                  <Checkbox
                    id={`flavor-${flavor.id}`}
                    checked={selectedFlavors.some((f) => f.id === flavor.id)}
                    onCheckedChange={() => handleFlavorToggle(flavor)}
                    disabled={selectedSize ? (selectedFlavors.length >= selectedSize.maxFlavors && !selectedFlavors.some((f) => f.id === flavor.id)) : true}
                  />
                  <Label htmlFor={`flavor-${flavor.id}`} className="flex-1 cursor-pointer">
                    <span className="font-medium">{flavor.name}</span>
                    {flavor.description && <span className="text-muted-foreground text-sm block">{flavor.description}</span>}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Seleção de Borda */}
          <div>
            <Label className="text-base font-semibold mb-2 block">Borda:</Label>
            <RadioGroup
              value={selectedBorder?.name}
              onValueChange={(value) => setSelectedBorder(borderOptions.find(b => b.name === value) || null)}
              className="grid grid-cols-2 gap-2"
            >
              {borderOptions.map((border) => (
                <div key={border.name} className="flex items-center space-x-2 p-2 border rounded-md">
                  <RadioGroupItem value={border.name} id={`border-${border.name}`} />
                  <Label htmlFor={`border-${border.name}`} className="flex-1 cursor-pointer">
                    <span className="font-medium">{border.name}</span>
                    {border.price > 0 && <span className="text-muted-foreground ml-2">R$ {border.price.toFixed(2)}</span>}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex items-center justify-between mt-4">
            <Label className="text-base font-semibold">Quantidade:</Label>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(prev => prev + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between p-4 border-t">
          <div className="flex items-center justify-between sm:justify-start sm:space-x-4 mb-2 sm:mb-0">
            <span className="text-lg font-semibold">Total:</span>
            <span className="text-xl font-bold text-primary">R$ {totalPrice.toFixed(2)}</span>
          </div>
          <Button onClick={handleAddToCart} disabled={!selectedSize || selectedFlavors.length === 0}>
            Adicionar ao Carrinho
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PizzaCustomizationModal;