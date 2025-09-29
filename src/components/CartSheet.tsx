"use client";

import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const CartSheet = () => {
  const { cartItems, updateQuantity, removeFromCart, getTotalItems, getTotalPrice } = useCart();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <ShoppingCart className="h-5 w-5" />
          {getTotalItems() > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full h-5 w-5 flex items-center justify-center text-xs">
              {getTotalItems()}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Seu Carrinho ({getTotalItems()})</SheetTitle>
        </SheetHeader>
        <Separator />
        <ScrollArea className="flex-1 py-4">
          {cartItems.length === 0 ? (
            <p className="text-center text-muted-foreground">Seu carrinho está vazio.</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.uniqueId} className="flex items-start gap-4">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                  <div className="flex-1 flex flex-col">
                    <h4 className="font-medium">
                      {item.name}
                      {item.selectedSize && <span className="text-sm text-muted-foreground"> ({item.selectedSize})</span>}
                    </h4>
                    {item.selectedFlavors && item.selectedFlavors.length > 0 && (
                      <div className="text-sm text-muted-foreground ml-2">
                        {item.selectedFlavors.map((flavor, index) => (
                          <p key={index}>- {flavor.name}</p>
                        ))}
                      </div>
                    )}
                    {item.selectedBorder && item.selectedBorder.name !== "Sem Borda" && (
                      <p className="text-sm text-muted-foreground ml-2">Borda: {item.selectedBorder.name}</p>
                    )}
                    <p className="text-sm text-muted-foreground mt-1">R$ {item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateQuantity(item.uniqueId, item.quantity - 1)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-6 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateQuantity(item.uniqueId, item.quantity + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => removeFromCart(item.uniqueId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <Separator />
        <SheetFooter className="flex flex-col gap-2 p-4">
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span>R$ {getTotalPrice().toFixed(2)}</span>
          </div>
          <Link to="/checkout" className="w-full">
            <Button className="w-full" disabled={cartItems.length === 0}>
              Finalizar Pedido
            </Button>
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default CartSheet;