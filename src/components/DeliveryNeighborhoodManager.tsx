"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Trash2, PlusCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';

interface DeliveryNeighborhood {
  id: string;
  name: string;
  delivery_fee: number;
  is_active: boolean;
  created_at: string;
}

const formSchema = z.object({
  name: z.string().min(2, { message: "O nome do bairro deve ter pelo menos 2 caracteres." }),
  delivery_fee: z.preprocess(
    (val) => parseFloat(String(val)),
    z.number().min(0, { message: "A taxa de entrega deve ser um número positivo ou zero." })
  ),
  is_active: z.boolean().default(true),
});

type DeliveryNeighborhoodFormValues = z.infer<typeof formSchema>;

const DeliveryNeighborhoodManager = () => {
  const [neighborhoods, setNeighborhoods] = useState<DeliveryNeighborhood[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNeighborhood, setEditingNeighborhood] = useState<DeliveryNeighborhood | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [neighborhoodCount, setNeighborhoodCount] = useState(0);

  const form = useForm<DeliveryNeighborhoodFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      delivery_fee: 0.00,
      is_active: true,
    },
  });

  const fetchNeighborhoods = async () => {
    setIsLoading(true);
    const { data, count, error } = await supabase
      .from('delivery_neighborhoods')
      .select('*', { count: 'exact' })
      .order('name', { ascending: true });

    if (error) {
      console.error("Erro ao buscar bairros de entrega:", error);
      toast.error("Falha ao carregar bairros de entrega.");
      setNeighborhoods([]);
      setNeighborhoodCount(0);
    } else {
      setNeighborhoods(data as DeliveryNeighborhood[]);
      setNeighborhoodCount(count || 0);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchNeighborhoods();
  }, []);

  const handleOpenModal = (neighborhood: DeliveryNeighborhood | null = null) => {
    setEditingNeighborhood(neighborhood);
    if (neighborhood) {
      form.reset({
        name: neighborhood.name,
        delivery_fee: neighborhood.delivery_fee,
        is_active: neighborhood.is_active,
      });
    } else {
      form.reset({
        name: '',
        delivery_fee: 0.00,
        is_active: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingNeighborhood(null);
    form.reset();
  };

  const onSubmit = async (values: DeliveryNeighborhoodFormValues) => {
    setIsSubmitting(true);
    try {
      if (editingNeighborhood) {
        // Update existing neighborhood
        const { error } = await supabase
          .from('delivery_neighborhoods')
          .update(values)
          .eq('id', editingNeighborhood.id);

        if (error) throw error;
        toast.success("Bairro atualizado com sucesso!");
      } else {
        // Add new neighborhood
        const { error } = await supabase
          .from('delivery_neighborhoods')
          .insert(values);

        if (error) throw error;
        toast.success("Bairro adicionado com sucesso!");
      }
      fetchNeighborhoods();
      handleCloseModal();
    } catch (error: any) {
      console.error("Erro ao salvar bairro:", error);
      toast.error(`Falha ao salvar bairro: ${error.message || 'Tente novamente.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNeighborhood = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este bairro?")) {
      return;
    }
    const { error } = await supabase
      .from('delivery_neighborhoods')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Erro ao excluir bairro:", error);
      toast.error("Falha ao excluir bairro.");
    } else {
      toast.success("Bairro excluído com sucesso!");
      fetchNeighborhoods();
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    const newActive = !currentActive;
    const { error } = await supabase
      .from('delivery_neighborhoods')
      .update({ is_active: newActive })
      .eq('id', id);

    if (error) {
      console.error("Erro ao alternar status de ativo:", error);
      toast.error("Falha ao alternar status de ativo do bairro.");
    } else {
      toast.success(`Status do bairro atualizado para ${newActive ? 'ativo' : 'inativo'}.`);
      fetchNeighborhoods();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <span className="text-muted-foreground text-sm">({neighborhoodCount} bairros cadastrados)</span>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> Adicionar Novo Bairro
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : neighborhoods.length === 0 ? (
        <p className="text-center text-muted-foreground">Nenhum bairro de entrega cadastrado.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bairro</TableHead>
                <TableHead>Taxa de Entrega</TableHead>
                <TableHead className="text-center">Ativo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {neighborhoods.map((neighborhood) => (
                <TableRow key={neighborhood.id}>
                  <TableCell className="font-medium">{neighborhood.name}</TableCell>
                  <TableCell>R$ {neighborhood.delivery_fee.toFixed(2)}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleActive(neighborhood.id, neighborhood.is_active)}
                      className="mx-auto"
                    >
                      {neighborhood.is_active ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4 text-red-500" />}
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(neighborhood)}
                      className="mr-2"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDeleteNeighborhood(neighborhood.id)}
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
            <DialogTitle>{editingNeighborhood ? 'Editar Bairro de Entrega' : 'Adicionar Novo Bairro de Entrega'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Bairro</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Centro, Vila Nova" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="delivery_fee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Taxa de Entrega (R$)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Bairro Ativo</FormLabel>
                      <FormDescription>
                        Define se este bairro está disponível para entrega.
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
                  {editingNeighborhood ? 'Salvar Alterações' : 'Adicionar Bairro'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DeliveryNeighborhoodManager;