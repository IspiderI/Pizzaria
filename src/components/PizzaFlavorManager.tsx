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
import { Pencil, Trash2, PlusCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch'; // Importar o componente Switch

interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
  image?: string;
  category: string;
  is_visible: boolean; // Adicionar is_visible
  created_at: string;
}

const formSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }),
  description: z.string().optional(),
  image: z.string().url({ message: "A URL da imagem deve ser válida." }).optional().or(z.literal('')),
  category: z.string().min(1, { message: "A categoria é obrigatória." }),
  is_visible: z.boolean().default(true), // Adicionar is_visible ao schema
});

type PizzaFlavorFormValues = z.infer<typeof formSchema>;

const PizzaFlavorManager = () => {
  const [flavors, setFlavors] = useState<PizzaFlavor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFlavor, setEditingFlavor] = useState<PizzaFlavor | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all'); // Novo estado para o filtro de categoria
  const [flavorCount, setFlavorCount] = useState(0); // Novo estado para a contagem de sabores

  const form = useForm<PizzaFlavorFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      image: '',
      category: '',
      is_visible: true, // Default para true
    },
  });

  const fetchFlavors = async () => {
    setIsLoading(true);
    let query = supabase
      .from('pizza_flavors')
      .select('*', { count: 'exact' }) // Adicionar count: 'exact'
      .order('name', { ascending: true });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory);
    }

    const { data, count, error } = await query; // Obter count do retorno

    if (error) {
      console.error("Erro ao buscar sabores de pizza:", error);
      toast.error("Falha ao carregar sabores de pizza.");
      setFlavors([]);
      setFlavorCount(0);
    } else {
      setFlavors(data as PizzaFlavor[]);
      setFlavorCount(count || 0); // Atualizar a contagem
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchFlavors();
  }, [selectedCategory]); // Refetch quando a categoria selecionada muda

  const handleOpenModal = (flavor: PizzaFlavor | null = null) => {
    setEditingFlavor(flavor);
    if (flavor) {
      form.reset({
        name: flavor.name,
        description: flavor.description || '',
        image: flavor.image || '',
        category: flavor.category,
        is_visible: flavor.is_visible,
      });
    } else {
      form.reset({
        name: '',
        description: '',
        image: '',
        category: '',
        is_visible: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingFlavor(null);
    form.reset();
  };

  const onSubmit = async (values: PizzaFlavorFormValues) => {
    setIsSubmitting(true);
    if (editingFlavor) {
      // Update existing flavor
      const { error } = await supabase
        .from('pizza_flavors')
        .update(values)
        .eq('id', editingFlavor.id);

      if (error) {
        console.error("Erro ao atualizar sabor:", error);
        toast.error("Falha ao atualizar sabor.");
      } else {
        toast.success("Sabor atualizado com sucesso!");
        fetchFlavors();
        handleCloseModal();
      }
    } else {
      // Add new flavor
      const { error } = await supabase
        .from('pizza_flavors')
        .insert(values);

      if (error) {
        console.error("Erro ao adicionar sabor:", error);
        toast.error("Falha ao adicionar sabor.");
      } else {
        toast.success("Sabor adicionado com sucesso!");
        fetchFlavors();
        handleCloseModal();
      }
    }
    setIsSubmitting(false);
  };

  const handleDeleteFlavor = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este sabor?")) {
      return;
    }
    const { error } = await supabase
      .from('pizza_flavors')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Erro ao excluir sabor:", error);
      toast.error("Falha ao excluir sabor.");
    } else {
      toast.success("Sabor excluído com sucesso!");
      fetchFlavors();
    }
  };

  const handleToggleVisibility = async (id: string, currentVisibility: boolean) => {
    const newVisibility = !currentVisibility;
    const { error } = await supabase
      .from('pizza_flavors')
      .update({ is_visible: newVisibility })
      .eq('id', id);

    if (error) {
      console.error("Erro ao alternar visibilidade:", error);
      toast.error("Falha ao alternar visibilidade do sabor.");
    } else {
      toast.success(`Visibilidade do sabor atualizada para ${newVisibility ? 'visível' : 'oculto'}.`);
      fetchFlavors(); // Recarrega a lista para refletir a mudança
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
              <SelectItem value="traditional">Tradicional</SelectItem>
              <SelectItem value="special">Especial</SelectItem>
              <SelectItem value="dessert">Doce</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-muted-foreground text-sm">({flavorCount} sabores)</span>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> Adicionar Novo Sabor
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : flavors.length === 0 ? (
        <p className="text-center text-muted-foreground">Nenhum sabor de pizza cadastrado para esta categoria.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-center">Visível</TableHead> {/* Nova coluna */}
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flavors.map((flavor) => (
                <TableRow key={flavor.id}>
                  <TableCell className="font-medium">{flavor.name}</TableCell>
                  <TableCell>{flavor.category}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleVisibility(flavor.id, flavor.is_visible)}
                      className="mx-auto"
                    >
                      {flavor.is_visible ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4 text-red-500" />}
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(flavor)}
                      className="mr-2"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDeleteFlavor(flavor.id)}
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
            <DialogTitle>{editingFlavor ? 'Editar Sabor de Pizza' : 'Adicionar Novo Sabor de Pizza'}</DialogTitle>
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
                      <Input placeholder="Nome do sabor" {...field} />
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
                      <Textarea placeholder="Descrição do sabor" {...field} />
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
                        <SelectItem value="traditional">Tradicional</SelectItem>
                        <SelectItem value="special">Especial</SelectItem>
                        <SelectItem value="dessert">Doce</SelectItem>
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
                        Define se este sabor aparecerá no cardápio principal.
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
                  {editingFlavor ? 'Salvar Alterações' : 'Adicionar Sabor'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PizzaFlavorManager;