"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

interface PizzaSizeOption {
  size: string;
  price: number;
  maxFlavors: number; // Nova propriedade para definir o máximo de sabores por tamanho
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

interface PizzaCustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  pizzaCategoryName: string; // ex: "Pizzas Tradicionais"
  availableFlavors: PizzaFlavor[];
  sizes: PizzaSizeOption[];
  borderOptions: PizzaBorderOption[];
  baseImage: string; // Imagem genérica para a categoria
}

const PizzaCustomizationModal = ({
  isOpen,
  onClose,
  pizzaCategoryName,
  availableFlavors,
  sizes,
  borderOptions,
  baseImage,
}: PizzaCustomizationModalProps) => {
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState<PizzaSizeOption | undefined>(sizes[0]);
  const [selectedFlavors, setSelectedFlavors] = useState<PizzaFlavor[]>([]);
  const [selectedBorder, setSelectedBorder] = useState<PizzaBorderOption | undefined>(borderOptions[0]);

  // Resetar o estado quando o modal abre/fecha
  useEffect(() => {
    if (isOpen) {
      setSelectedSize(sizes[0]);
      setSelectedFlavors([]);
      setSelectedBorder(borderOptions[0]);
      // O console.log aqui já foi verificado pelo usuário e está correto.
    }
  }, [isOpen, sizes, borderOptions, pizzaCategoryName, availableFlavors]);

  const handleFlavorToggle = (flavor: PizzaFlavor, isChecked: boolean) => {
    if (isChecked) {
      if (selectedFlavors.length < (selectedSize?.maxFlavors || 1)) {
        setSelectedFlavors((prev) => [...prev, flavor]);
      } else {
        toast.error(`Você pode selecionar no máximo ${selectedSize?.maxFlavors || 1} sabor(es) para o tamanho ${selectedSize?.size || 'selecionado'}.`);
      }
    } else {
      setSelectedFlavors((prev) => prev.filter((f) => f.id !== flavor.id));
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Por favor, selecione um tamanho para a pizza.");
      return;
    }
    if (selectedFlavors.length === 0) {
      toast.error("Por favor, selecione pelo menos um sabor para a pizza.");
      return;
    }

    addToCart({
      baseId: pizzaCategoryName.toLowerCase().replace(/\s/g, '-'), // ID único para a categoria
      categoryName: pizzaCategoryName,
      selectedSizeOption: selectedSize,
      selectedFlavors: selectedFlavors,
      selectedBorderOption: selectedBorder || borderOptions[0], // Garante uma borda padrão
      image: baseImage,
    });
    onClose();
  };

  const currentPrice = (selectedSize?.price || 0) + (selectedBorder?.price || 0);
  const maxFlavors = selectedSize?.maxFlavors || 1;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Personalizar {pizzaCategoryName}</DialogTitle>
        </DialogHeader>
        <Separator />
        <ScrollArea className="pr-4 h-[300px] border border-red-500"> {/* Alterado para h-[300px] e adicionado borda */}
          <div className="grid gap-4 py-4 border border-blue-500"> {/* Adicionado borda */}
            {/* Tamanho da Pizza */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="size" className="text-right">
                Tamanho
              </Label>
              <Select
                onValueChange={(value) => {
                  const chosenSize = sizes.find((s) => s.size === value);
                  setSelectedSize(chosenSize);
                  // Se o novo tamanho tiver menos sabores máximos, remove os sabores selecionados em excesso
                  if (chosenSize && selectedFlavors.length > chosenSize.maxFlavors) {
                    setSelectedFlavors(prev => prev.slice(0, chosenSize.maxFlavors));
                  }
                }}
                value={selectedSize?.size || ''}
              >
                <SelectTrigger id="size" className="col-span-3">
                  <SelectValue placeholder="Selecione o tamanho" />
                </SelectTrigger>
                <SelectContent>
                  {sizes.map((sizeOption) => (
                    <SelectItem key={sizeOption.size} value={sizeOption.size}>
                      {sizeOption.size} - R$ {sizeOption.price.toFixed(2)} ({sizeOption.maxFlavors} sabor{sizeOption.maxFlavors > 1 ? 'es' : ''})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Opções de Borda */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="border" className="text-right">
                Borda
              </Label>
              <Select
                onValueChange={(value) => {
                  const chosenBorder = borderOptions.find((b) => b.name === value);
                  setSelectedBorder(chosenBorder);
                }}
                value={selectedBorder?.name || ''}
              >
                <SelectTrigger id="border" className="col-span-3">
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

            <Separator />

            {/* Seleção de Sabores */}
            <div>
              <Label className="text-lg font-semibold mb-2 block">
                Sabores ({selectedFlavors.length}/{maxFlavors})
              </Label>
              <div className="grid grid-cols-1 gap-2">
                {availableFlavors.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhum sabor disponível para esta categoria.</p>
                ) : (
                  availableFlavors.map((flavor) => {
                    console.log("Rendering flavor:", flavor.name, flavor.id);
                    return (
                      <div key={flavor.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`flavor-${flavor.id}`}
                          checked={selectedFlavors.some((f) => f.id === flavor.id)}
                          onCheckedChange={(isChecked: boolean) => handleFlavorToggle(flavor, isChecked)}
                          disabled={!selectedFlavors.some((f) => f.id === flavor.id) && selectedFlavors.length >= maxFlavors}
                        />
                        <label
                          htmlFor={`flavor-${flavor.id}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {flavor.name}
                          {flavor.description && <span className="text-muted-foreground text-xs ml-2">({flavor.description})</span>}
                        </label>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter className="flex flex-col gap-2 pt-4">
          <div className="flex justify-between font-bold text-lg">
            <span>Preço Total:</span>
            <span>R$ {currentPrice.toFixed(2)}</span>
          </div>
          <Button onClick={handleAddToCart} className="w-full" disabled={selectedFlavors.length === 0}>
            Adicionar ao Carrinho
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PizzaCustomizationModal;