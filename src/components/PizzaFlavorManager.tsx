"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox"; // Importar Checkbox
import { Loader2 } from 'lucide-react';

interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
  image: string;
  category: string;
  is_visible: boolean; // Adicionar is_visible
}

interface PizzaFlavorManagerProps {
  isOpen: boolean;
  onClose: () => void;
  editingFlavor?: PizzaFlavor | null;
  onFlavorSaved: () => void;
}

const PizzaFlavorManager = ({ isOpen, onClose, editingFlavor, onFlavorSaved }: PizzaFlavorManagerProps) => {
  const [flavor, setFlavor] = useState<Omit<PizzaFlavor, 'id'>>({
    name: '',
    description: '',
    image: '',
    category: 'traditional', // Default category
    is_visible: true, // Default to visible
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (editingFlavor) {
      setFlavor({
        name: editingFlavor.name,
        description: editingFlavor.description || '',
        image: editingFlavor.image || '',
        category: editingFlavor.category,
        is_visible: editingFlavor.is_visible,
      });
    } else {
      setFlavor({
        name: '',
        description: '',
        image: '',
        category: 'traditional',
        is_visible: true,
      });
    }
  }, [editingFlavor, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFlavor((prev) => ({ ...prev, [id]: value }));
  };

  const handleCategoryChange = (value: string) => {
    setFlavor((prev) => ({ ...prev, category: value }));
  };

  const handleVisibilityChange = (checked: boolean) => {
    setFlavor((prev) => ({ ...prev, is_visible: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (editingFlavor) {
        // Update existing flavor
        const { error } = await supabase
          .from('pizza_flavors')
          .update(flavor)
          .eq('id', editingFlavor.id);

        if (error) {
          console.error("Erro ao atualizar sabor:", error);
          toast.error(`Falha ao atualizar sabor: ${error.message}`);
          throw error;
        }
        toast.success("Sabor atualizado com sucesso!");
      } else {
        // Add new flavor
        const { error } = await supabase
          .from('pizza_flavors')
          .insert(flavor);

        if (error) {
          console.error("Erro ao adicionar sabor:", error);
          toast.error(`Falha ao adicionar sabor: ${error.message}`);
          throw error;
        }
        toast.success("Sabor adicionado com sucesso!");
      }
      onFlavorSaved();
      onClose();
    } catch (error) {
      console.error("Erro no handleSubmit:", error);
      // toast.error("Ocorreu um erro inesperado."); // Já tratado acima com a mensagem do Supabase
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{editingFlavor ? 'Editar Sabor de Pizza' : 'Adicionar Novo Sabor de Pizza'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nome
            </Label>
            <Input
              id="name"
              value={flavor.name}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Descrição
            </Label>
            <Textarea
              id="description"
              value={flavor.description}
              onChange={handleChange}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="image" className="text-right">
              URL da Imagem
            </Label>
            <Input
              id="image"
              value={flavor.image}
              onChange={handleChange}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">
              Categoria
            </Label>
            <Select onValueChange={handleCategoryChange} value={flavor.category}>
              <SelectTrigger id="category" className="col-span-3">
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="traditional">Tradicional</SelectItem>
                <SelectItem value="special">Especial</SelectItem>
                <SelectItem value="dessert">Doce</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="is_visible" className="text-right">
              Visível
            </Label>
            <Checkbox
              id="is_visible"
              checked={flavor.is_visible}
              onCheckedChange={handleVisibilityChange}
              className="col-span-3 justify-self-start"
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {editingFlavor ? 'Salvar Alterações' : 'Adicionar Sabor'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PizzaFlavorManager;