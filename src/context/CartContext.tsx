"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';

// Definir a interface para um item no carrinho
export interface CartItem {
  id: string;
  name: string;
  image?: string;
  selected_size?: string;
  selected_flavors?: string[];
  selected_border?: string;
  quantity: number;
  price: number;
  description?: string;
  hasbacon?: boolean; // Nova propriedade para a opção de bacon (corrigido para lowercase)
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string, size?: string, flavors?: string[], border?: string, hasbacon?: boolean) => void;
  updateQuantity: (itemId: string, newQuantity: number, size?: string, flavors?: string[], border?: string, hasbacon?: boolean) => void;
  clearCart: () => void;
  cartTotal: number;
  cartItemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Carregar carrinho do localStorage ao iniciar
  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      setCart(JSON.parse(storedCart));
    }
  }, []);

  // Salvar carrinho no localStorage sempre que ele mudar
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item: CartItem) => {
    setCart((prevCart) => {
      // Lógica para encontrar um item existente com base em ID, tamanho, sabores e borda
      const existingItemIndex = prevCart.findIndex(
        (cartItem) =>
          cartItem.id === item.id &&
          cartItem.selected_size === item.selected_size &&
          JSON.stringify(cartItem.selected_flavors) === JSON.stringify(item.selected_flavors) &&
          cartItem.selected_border === item.selected_border &&
          cartItem.hasbacon === item.hasbacon // Incluir hasbacon na comparação (corrigido)
      );

      if (existingItemIndex > -1) {
        // Se o item já existe, atualiza a quantidade
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity += item.quantity;
        return updatedCart;
      } else {
        // Se o item não existe, adiciona-o ao carrinho
        return [...prevCart, { ...item }];
      }
    });
  };

  const removeFromCart = (itemId: string, size?: string, flavors?: string[], border?: string, hasbacon?: boolean) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) =>
          !(
            item.id === itemId &&
            item.selected_size === size &&
            JSON.stringify(item.selected_flavors) === JSON.stringify(flavors) &&
            item.selected_border === border &&
            item.hasbacon === hasbacon // Incluir hasbacon na comparação (corrigido)
          )
      )
    );
    toast.info("Item removido do carrinho.");
  };

  const updateQuantity = (itemId: string, newQuantity: number, size?: string, flavors?: string[], border?: string, hasbacon?: boolean) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId, size, flavors, border, hasbacon);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === itemId &&
        item.selected_size === size &&
        JSON.stringify(item.selected_flavors) === JSON.stringify(flavors) &&
        item.selected_border === border &&
        item.hasbacon === hasbacon // Incluir hasbacon na comparação (corrigido)
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    toast.info("Carrinho limpo.");
  };

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};