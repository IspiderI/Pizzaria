"use client";

import React, { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger, // Importar SheetTrigger
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from '@/context/CartContext';
import { Trash2, Plus, Minus } from 'lucide-react';
import { Separator } from "@/components/ui/separator";
import { useNavigate } from 'react-router-dom';

const CartSheet = () => {
  const { cart, updateQuantity, removeFromCart, cartItemCount, cartTotal } = useCart();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false); // Estado para controlar a abertura do Sheet

  const handleCheckout = () => {
    setIsOpen(false); // Fecha o Sheet antes de navegar
    navigate('/checkout');
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}> {/* Controlar o estado do Sheet */}
      <SheetTrigger asChild> {/* Envolver o botão com SheetTrigger */}
        <Button variant="outline" className="relative">
          Carrinho ({cartItemCount})
          {cartItemCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold">
              {cartItemCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Seu Carrinho</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 pr-4">
          {cart.length === 0 ? (
            <p className="text-center text-muted-foreground mt-8">Seu carrinho está vazio.</p>
          ) : (
            <div className="space-y-4">
              {cart.map((item, index) => (
                <div key={`${item.id}-${item.selected_size}-${item.selected_flavors?.join('-')}-${item.selected_border}-${item.hasBacon}-${index}`} className="flex items-center space-x-4 border-b pb-4 last:border-b-0">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold">{item.name}</p>
                    {item.selected_size && <p className="text-sm text-muted-foreground">{item.selected_size}</p>}
                    {item.selected_flavors && item.selected_flavors.length > 0 && (
                      <p className="text-xs text-muted-foreground">Sabores: {item.selected_flavors.join(', ')}</p>
                    )}
                    {item.selected_border && item.selected_border !== "Sem Borda" && (
                      <p className="text-xs text-muted-foreground">Borda: {item.selected_border}</p>
                    )}
                    {item.hasBacon && (
                      <p className="text-xs text-muted-foreground">c/ bacon</p>
                    )}
                    <p className="text-sm font-medium">R$ {(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.id, item.quantity - 1, item.selected_size, item.selected_flavors, item.selected_border, item.hasBacon)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-6 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.id, item.quantity + 1, item.selected_size, item.selected_flavors, item.selected_border, item.hasBacon)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromCart(item.id, item.selected_size, item.selected_flavors, item.selected_border, item.hasBacon)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <SheetFooter className="mt-auto p-4 border-t">
          <div className="flex justify-between items-center w-full mb-4">
            <span className="text-lg font-semibold">Total:</span>
            <span className="text-xl font-bold text-primary">R$ {cartTotal.toFixed(2)}</span>
          </div>
          <Button className="w-full" onClick={handleCheckout} disabled={cart.length === 0}>
            Finalizar Pedido
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default CartSheet;