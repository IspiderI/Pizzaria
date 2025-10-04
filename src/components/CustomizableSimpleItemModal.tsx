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
import { useCart } from '@/context/CartContext';
import { toast } from 'sonner';
import { Plus, Minus } from 'lucide-react';
import { Switch } from '@/components/ui/switch'; // Importar Switch

interface SimpleMenuItem {
  id: string;
  name: string;
  description?: string;
  price: number; // Preço base, pode não ser usado diretamente se houver tamanhos
  image: string;
  category: string;
  is_visible: boolean;
}

interface CustomizableItemSize {
  id: string;
  item_id: string;
  size_name: string;
  price: number;
  description?: string;
  is_visible: boolean;
}

interface CustomizableSimpleItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: SimpleMenuItem;
  sizes: CustomizableItemSize[];
}

const CustomizableSimpleItemModal = ({ isOpen, onClose, item, sizes }: CustomizableSimpleItemModalProps) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<CustomizableItemSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [hasBacon, setHasBacon] = useState(false); // Novo estado para a opção de bacon
  const BACON_PRICE = 2.00; // Preço fixo para o bacon por enquanto

  useEffect(() => {
    if (isOpen && sizes.length > 0) {
      setSelectedSize(sizes[0]); // Seleciona o primeiro tamanho por padrão ao abrir
      setQuantity(1); // Reseta a quantidade
      setHasBacon(false); // Reseta a opção de bacon
    }
  }, [isOpen, sizes]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Por favor, selecione um tamanho.");
      return;
    }

    const itemToAdd = {
      id: item.id,
      name: item.name,
      image: item.image,
      selected_size: selectedSize.size_name,
      quantity: quantity,
      price: selectedSize.price + (hasBacon ? BACON_PRICE : 0), // Adiciona o preço do bacon
      description: item.description,
      hasBacon: hasBacon, // Inclui a informação do bacon
    };

    addToCart(itemToAdd);
    toast.success(`${quantity}x ${item.name} (${selectedSize.size_name}) adicionado ao carrinho!`);
    onClose();
  };

  const currentPrice = selectedSize ? selectedSize.price : 0;
  const totalPrice = (currentPrice + (hasBacon ? BACON_PRICE : 0)) * quantity;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Personalizar {item.name}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {item.image && (
            <img src={item.image} alt={item.name} className="w-full h-48 object-cover rounded-md mb-4" />
          )}
          <p className="text-muted-foreground text-sm">{item.description}</p>

          {sizes.length > 0 && (
            <div>
              <Label className="text-base font-semibold mb-2 block">Tamanho:</Label>
              <RadioGroup
                value={selectedSize?.id}
                onValueChange={(value) => setSelectedSize(sizes.find(s => s.id === value) || null)}
                className="grid grid-cols-2 gap-2"
              >
                {sizes.map((size) => (
                  <div key={size.id} className="flex items-center space-x-2 p-2 border rounded-md">
                    <RadioGroupItem value={size.id} id={`size-${size.id}`} />
                    <Label htmlFor={`size-${size.id}`} className="flex-1 cursor-pointer">
                      <span className="font-medium">{size.size_name}</span>
                      <span className="text-muted-foreground ml-2">R$ {size.price.toFixed(2)}</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {/* Nova opção "c/ bacon" */}
          <div className="flex items-center justify-between space-x-2 p-2 border rounded-md">
            <Label htmlFor="has-bacon" className="flex-1 cursor-pointer text-base font-medium">
              c/ bacon <span className="text-muted-foreground ml-2">(+ R$ {BACON_PRICE.toFixed(2)})</span>
            </Label>
            <Switch
              id="has-bacon"
              checked={hasBacon}
              onCheckedChange={setHasBacon}
            />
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
          <Button onClick={handleAddToCart} disabled={!selectedSize}>
            Adicionar ao Carrinho
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomizableSimpleItemModal;