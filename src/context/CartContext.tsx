"use client";

import React, { createContext, useState, useContext, ReactNode } from 'react';
import { toast } from 'sonner';

interface PizzaSizeOption {
  size: string;
  price: number;
}

interface PizzaBorderOption {
  name: string;
  price: number;
}

interface PizzaItem {
  id: string;
  name: string;
  description?: string;
  image: string;
  sizes?: PizzaSizeOption[]; // Agora pizzas terão um array de tamanhos
  price?: number; // Preço opcional para itens que não são pizza (como bebidas)
  borderOptions?: PizzaBorderOption[]; // Opções de borda para pizzas
}

interface CartItem extends PizzaItem {
  quantity: number;
  selectedSize?: string; // Adiciona o tamanho selecionado ao item do carrinho
  selectedBorder?: PizzaBorderOption; // Adiciona a borda selecionada ao item do carrinho
  price: number; // O preço no carrinho será o preço do tamanho selecionado + preço da borda
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: PizzaItem, selectedSizeOption?: PizzaSizeOption, selectedBorderOption?: PizzaBorderOption) => void; // Atualiza a assinatura
  removeFromCart: (id: string, selectedSize?: string, selectedBorderName?: string) => void; // Adiciona selectedBorderName para remover item específico
  updateQuantity: (id: string, quantity: number, selectedSize?: string, selectedBorderName?: string) => void; // Adiciona selectedBorderName para atualizar item específico
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (item: PizzaItem, selectedSizeOption?: PizzaSizeOption, selectedBorderOption?: PizzaBorderOption) => {
    setCartItems((prevItems) => {
      const basePrice = selectedSizeOption ? selectedSizeOption.price : (item.price || 0);
      const borderPrice = selectedBorderOption ? selectedBorderOption.price : 0;
      const itemPrice = basePrice + borderPrice;
      const itemSelectedSize = selectedSizeOption ? selectedSizeOption.size : undefined;
      const itemSelectedBorder = selectedBorderOption;

      const existingItemIndex = prevItems.findIndex(
        (cartItem) =>
          cartItem.id === item.id &&
          cartItem.selectedSize === itemSelectedSize &&
          cartItem.selectedBorder?.name === itemSelectedBorder?.name
      );

      if (existingItemIndex > -1) {
        toast.success(`${item.name} (${itemSelectedSize || ''}${itemSelectedBorder ? `, Borda: ${itemSelectedBorder.name}` : ''}) adicionado ao carrinho!`);
        return prevItems.map((cartItem, index) =>
          index === existingItemIndex
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        toast.success(`${item.name} (${itemSelectedSize || ''}${itemSelectedBorder ? `, Borda: ${itemSelectedBorder.name}` : ''}) adicionado ao carrinho!`);
        return [...prevItems, { ...item, quantity: 1, price: itemPrice, selectedSize: itemSelectedSize, selectedBorder: itemSelectedBorder }];
      }
    });
  };

  const removeFromCart = (id: string, selectedSize?: string, selectedBorderName?: string) => {
    setCartItems((prevItems) => {
      const itemToRemove = prevItems.find(item =>
        item.id === id &&
        item.selectedSize === selectedSize &&
        item.selectedBorder?.name === selectedBorderName
      );
      if (itemToRemove) {
        toast.info(`${itemToRemove.name} (${itemToRemove.selectedSize || ''}${itemToRemove.selectedBorder ? `, Borda: ${itemToRemove.selectedBorder.name}` : ''}) removido do carrinho.`);
      }
      return prevItems.filter((item) =>
        !(item.id === id && item.selectedSize === selectedSize && item.selectedBorder?.name === selectedBorderName)
      );
    });
  };

  const updateQuantity = (id: string, quantity: number, selectedSize?: string, selectedBorderName?: string) => {
    setCartItems((prevItems) => {
      if (quantity <= 0) {
        return prevItems.filter((item) =>
          !(item.id === id && item.selectedSize === selectedSize && item.selectedBorder?.name === selectedBorderName)
        );
      }
      return prevItems.map((item) =>
        (item.id === id && item.selectedSize === selectedSize && item.selectedBorder?.name === selectedBorderName)
          ? { ...item, quantity }
          : item
      );
    });
  };

  const clearCart = () => {
    setCartItems([]);
    toast.info("Carrinho limpo.");
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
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