"use client";

import React, { createContext, useState, useContext, ReactNode } from 'react';
import { toast } from 'sonner';

interface PizzaSizeOption {
  size: string;
  price: number;
  maxFlavors: number; // Nova propriedade para definir o máximo de sabores por tamanho
}

interface PizzaBorderOption {
  name: string;
  price: number;
}

// Representa um único sabor de pizza (ex: "Calabresa", "Frango Catupiry")
interface PizzaFlavor {
  id: string;
  name: string;
  description?: string; // Descrição do sabor
  image: string; // Imagem para o sabor (pode ser genérica para uma categoria)
}

// Representa um item de pizza personalizável que pode ser adicionado ao carrinho
interface CustomizablePizza {
  baseId: string; // ex: "traditional-pizza", "special-pizza"
  categoryName: string; // ex: "Pizzas Tradicionais"
  selectedSizeOption: PizzaSizeOption;
  selectedFlavors: PizzaFlavor[];
  selectedBorderOption: PizzaBorderOption;
  image: string; // Imagem base para a categoria de pizza
}

// Representa um item de menu simples (bebidas, pastéis, porções, adicionais)
interface SimpleMenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image: string;
  // Adicionado para itens simples personalizáveis (como Pastel Especial)
  selectedSizeOption?: {
    size: string;
    price: number;
    maxFlavors?: number; // Opcional, pois pode não se aplicar a todos os itens simples
  };
}

// Item como aparece no carrinho
interface CartItem {
  uniqueId: string; // Um ID único para esta combinação específica de pizza/tamanho/sabores/borda
  type: 'pizza' | 'simple';
  id: string; // ID do item original (para itens simples) ou baseId (para pizzas)
  name: string; // Nome de exibição (ex: "Pizza Tradicional" ou "Pastel Especial")
  quantity: number;
  price: number; // Preço calculado para este item do carrinho
  image: string; // Imagem principal para exibição
  description?: string; // Descrição para itens simples, ou descrições combinadas dos sabores para pizzas

  // Propriedades específicas da pizza
  selectedSize?: string;
  selectedFlavors?: PizzaFlavor[];
  selectedBorder?: PizzaBorderOption;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: SimpleMenuItem | CustomizablePizza) => void;
  removeFromCart: (uniqueId: string) => void;
  updateQuantity: (uniqueId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const generateUniqueId = (item: SimpleMenuItem | CustomizablePizza): string => {
    if ('selectedFlavors' in item) {
      // Para pizzas, crie um ID único baseado em baseId, tamanho, sabores ordenados e borda
      const flavorIds = item.selectedFlavors.map(f => f.id).sort().join('-');
      return `${item.baseId}-${item.selectedSizeOption.size}-${flavorIds}-${item.selectedBorderOption.name}`;
    } else if (item.selectedSizeOption) {
      // Para itens simples personalizáveis (como Pastel Especial com tamanho)
      return `${item.id}-${item.selectedSizeOption.size}`;
    } else {
      // Para itens simples normais
      return item.id;
    }
  };

  const addToCart = (item: SimpleMenuItem | CustomizablePizza) => {
    setCartItems((prevItems) => {
      const uniqueId = generateUniqueId(item);

      const existingItemIndex = prevItems.findIndex(
        (cartItem) => cartItem.uniqueId === uniqueId
      );

      if (existingItemIndex > -1) {
        const existingCartItem = prevItems[existingItemIndex];
        let toastMessage = `${existingCartItem.name}`;
        if (existingCartItem.selectedSize) toastMessage += ` (${existingCartItem.selectedSize})`;
        if (existingCartItem.selectedFlavors && existingCartItem.selectedFlavors.length > 0) {
          toastMessage += ` com ${existingCartItem.selectedFlavors.map(f => f.name).join(', ')}`;
        }
        if (existingCartItem.selectedBorder && existingCartItem.selectedBorder.name !== "Sem Borda") {
          toastMessage += ` (Borda: ${existingCartItem.selectedBorder.name})`;
        }
        toast.success(`${toastMessage} adicionado ao carrinho!`);

        return prevItems.map((cartItem, index) =>
          index === existingItemIndex
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        let newCartItem: CartItem;
        if ('selectedFlavors' in item) {
          // Pizza Personalizável
          const calculatedPrice = item.selectedSizeOption.price + item.selectedBorderOption.price;
          newCartItem = {
            uniqueId,
            type: 'pizza',
            id: item.baseId,
            name: item.categoryName, // Nome da categoria para exibição da pizza
            quantity: 1,
            price: calculatedPrice,
            image: item.selectedFlavors[0]?.image || item.image, // Usa a imagem do primeiro sabor ou a genérica da categoria
            selectedSize: item.selectedSizeOption.size,
            selectedFlavors: item.selectedFlavors,
            selectedBorder: item.selectedBorderOption,
            description: item.selectedFlavors.map(f => f.description).filter(Boolean).join(' / '), // Combina descrições dos sabores
          };
          let toastMessage = `${newCartItem.name} (${newCartItem.selectedSize}) com ${newCartItem.selectedFlavors?.map(f => f.name).join(', ')}`;
          if (newCartItem.selectedBorder && newCartItem.selectedBorder.name !== "Sem Borda") {
            toastMessage += ` (Borda: ${newCartItem.selectedBorder.name})`;
          }
          toast.success(`${toastMessage} adicionado ao carrinho!`);
        } else {
          // Item de Menu Simples (incluindo os personalizáveis com selectedSizeOption)
          newCartItem = {
            uniqueId,
            type: 'simple',
            id: item.id,
            name: item.name,
            quantity: 1,
            price: item.selectedSizeOption ? item.selectedSizeOption.price : item.price, // Usar preço do tamanho se for personalizável
            image: item.image,
            description: item.description,
            selectedSize: item.selectedSizeOption?.size, // Adicionar o tamanho selecionado
          };
          let toastMessage = `${newCartItem.name}`;
          if (newCartItem.selectedSize) toastMessage += ` (${newCartItem.selectedSize})`;
          toast.success(`${toastMessage} adicionado ao carrinho!`);
        }
        return [...prevItems, newCartItem];
      }
    });
  };

  const removeFromCart = (uniqueId: string) => {
    setCartItems((prevItems) => {
      const itemToRemove = prevItems.find(item => item.uniqueId === uniqueId);
      if (itemToRemove) {
        let toastMessage = `${itemToRemove.name}`;
        if (itemToRemove.selectedSize) toastMessage += ` (${itemToRemove.selectedSize})`;
        if (itemToRemove.selectedFlavors && itemToRemove.selectedFlavors.length > 0) {
          toastMessage += ` com ${itemToRemove.selectedFlavors.map(f => f.name).join(', ')}`;
        }
        if (itemToRemove.selectedBorder && itemToRemove.selectedBorder.name !== "Sem Borda") {
          toastMessage += ` (Borda: ${itemToRemove.selectedBorder.name})`;
        }
        toast.info(`${toastMessage} removido do carrinho.`);
      }
      return prevItems.filter((item) => item.uniqueId !== uniqueId);
    });
  };

  const updateQuantity = (uniqueId: string, quantity: number) => {
    setCartItems((prevItems) => {
      if (quantity <= 0) {
        return prevItems.filter((item) => item.uniqueId !== uniqueId);
      }
      return prevItems.map((item) =>
        item.uniqueId === uniqueId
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

// Adicionando displayName para melhor depuração no React DevTools
CartProvider.displayName = "CartProvider";

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};