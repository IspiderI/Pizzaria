"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Trash2, PlusCircle, Loader2, Eye, EyeOff, Search } from 'lucide-react'; // Importar Search icon
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch'; // Importar o componente Switch

interface SimpleMenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category: string;
  is_visible: boolean; // Adicionar is_visible
  created_at: string;
}

const formSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }),
  description: z.string().optional(),
  price: z.preprocess(
    (val) => parseFloat(String(val)),
    z.number().min(0.01, { message: "O preço deve ser um número positivo." })
  ),
  image: z.string().url({ message: "A URL da imagem deve ser válida." }).optional().or(z.literal('')),
  category: z.string().min(1, { message: "A categoria é obrigatória." }),
  is_visible: z.boolean().default(true), // Adicionar is_visible ao schema
});

type SimpleItemFormValues = z.infer<typeof formSchema>;

const SimpleItemManager = () => {
  const [items, setItems] = useState<SimpleMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SimpleMenuItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all'); // Novo estado para o filtro de categoria
  const [itemCount, setItemCount] = useState(0); // Novo estado para a contagem de itens
  const [searchTerm, setSearchTerm] = useState(''); // Novo estado para o termo de busca

  const form = useForm<SimpleItemFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      image: '',
      category: '',
      is_visible: true,
    },
  });

  const fetchItems = async () => {
    setIsLoading(true);
    let query = supabase
      .from('simple_menu_items')
      .select('*', { count: 'exact' }) // Adicionar count: 'exact'
      .order('name', { ascending: true });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory);
    }

    if (searchTerm) {
      query = query.or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
    }

    const { data, count, error } = await query; // Obter count do retorno

    if (error) {
      console.error("Erro ao buscar itens do menu simples:", error);
      toast.error("Falha ao carregar itens do menu.");
      setItems([]);
      setItemCount(0);
    } else {
      setItems(data as SimpleMenuItem[]);
      setItemCount(count || 0); // Atualizar a contagem
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, [selectedCategory, searchTerm]); // Refetch quando a categoria ou o termo de busca muda

  const handleOpenModal = (item: SimpleMenuItem | null = null) => {
    setEditingItem(item);
    if (item) {
      form.reset({
        name: item.name,
        description: item.description || '',
        price: item.price,
        image: item.image || '',
        category: item.category,
        is_visible: item.is_visible,
      });
    } else {
      form.reset({
        name: '',
        description: '',
        price: 0,
        image: '',
        category: '',
        is_visible: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    form.reset();
  };

  const onSubmit = async (values: SimpleItemFormValues) => {
    setIsSubmitting(true);
    if (editingItem) {
      // Update existing item
      const { error } = await supabase
        .from('simple_menu_items')
        .update(values)
        .eq('id', editingItem.id);

      if (error) {
        console.error("Erro ao atualizar item:", error);
        toast.error("Falha ao atualizar item.");
      } else {
        toast.success("Item atualizado com sucesso!");
        fetchItems();
        handleCloseModal();
      }
    } else {
      // Add new item
      const { error } = await supabase
        .from('simple_menu_items')
        .insert(values);

      if (error) {
        console.error("Erro ao adicionar item:", error);
        toast.error("Falha ao adicionar item.");
      } else {
        toast.success("Item adicionado com sucesso!");
        fetchItems();
        handleCloseModal();
      }
    }
    setIsSubmitting(false);
  };

  const handleDeleteItem = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este item?")) {
      return;
    }
    const { error } = await supabase
      .from('simple_menu_items')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Erro ao excluir item:", error);
      toast.error("Falha ao excluir item.");
    } else {
      toast.success("Item excluído com sucesso!");
      fetchItems();
    }
  };

  const handleToggleVisibility = async (id: string, currentVisibility: boolean) => {
    const newVisibility = !currentVisibility;
    const { error } = await supabase
      .from('simple_menu_items')
      .update({ is_visible: newVisibility })
      .eq('id', id);

    if (error) {
      console.error("Erro ao alternar visibilidade:", error);
      toast.error("Falha ao alternar visibilidade do item.");
    } else {
      toast.success(`Visibilidade do item atualizada para ${newVisibility ? 'visível' : 'oculto'}.`);
      fetchItems(); // Recarrega a lista para refletir a mudança
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Select onValueChange={setSelectedCategory} value={selectedCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as Categorias</SelectItem>
              <SelectItem value="drink">Bebida</SelectItem>
              <SelectItem value="pastel">Pastel</SelectItem>
              <SelectItem value="portion">Porção</SelectItem>
              <SelectItem value="add_on">Adicional</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-muted-foreground text-sm">({itemCount} itens)</span>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> Adicionar Novo Item
        </Button>
      </div>

      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar item por nome ou descrição..."
          className="pl-9"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-center text-muted-foreground">Nenhum item de menu simples cadastrado para esta categoria.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead className="text-center">Visível</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>R$ {item.price.toFixed(2)}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleVisibility(item.id, item.is_visible)}
                      className="mx-auto"
                    >
                      {item.is_visible ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4 text-red-500" />}
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(item)}
                      className="mr-2"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Editar Item do Menu' : 'Adicionar Novo Item do Menu'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome do item" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Descrição do item" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL da Imagem (Opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://exemplo.com/imagem.jpg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoria</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="drink">Bebida</SelectItem>
                        <SelectItem value="pastel">Pastel</SelectItem>
                        <SelectItem value="portion">Porção</SelectItem>
                        <SelectItem value="add_on">Adicional</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="is_visible"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Visível na Página Inicial</FormLabel>
                      <FormDescription>
                        Define se este item aparecerá no cardápio principal.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button variant="outline" onClick={handleCloseModal} type="button">
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingItem ? 'Salvar Alterações' : 'Adicionar Item'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SimpleItemManager;