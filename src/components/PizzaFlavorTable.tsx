"use client";

import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Loader2, Eye, EyeOff } from 'lucide-react'; // Importar Eye e EyeOff
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PizzaFlavor {
  id: string;
  name: string;
  description?: string;
  image: string;
  category: string;
  is_visible: boolean;
}

interface PizzaFlavorTableProps {
  flavors: PizzaFlavor[];
  isLoading: boolean;
  onEditFlavor: (flavor: PizzaFlavor) => void;
  onRefreshFlavors: () => void; // Renomeado para ser mais genérico
}

const PizzaFlavorTable = ({ flavors, isLoading, onEditFlavor, onRefreshFlavors }: PizzaFlavorTableProps) => {
  const [flavorToDelete, setFlavorToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false); // Novo estado para o toggle

  const handleDelete = async () => {
    if (!flavorToDelete) return;

    setIsDeleting(true);
    const { error } = await supabase
      .from('pizza_flavors')
      .delete()
      .eq('id', flavorToDelete);

    if (error) {
      console.error("Erro ao excluir sabor:", error);
      toast.error(`Falha ao excluir sabor: ${error.message}`);
    } else {
      toast.success("Sabor excluído com sucesso!");
      onRefreshFlavors(); // Recarrega a lista de sabores
    }
    setIsDeleting(false);
    setFlavorToDelete(null);
  };

  const handleToggleVisibility = async (id: string, currentVisibility: boolean) => {
    setIsTogglingVisibility(true);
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
      onRefreshFlavors(); // Recarrega a lista para refletir a mudança
    }
    setIsTogglingVisibility(false);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-muted-foreground">Carregando sabores...</p>
      </div>
    );
  }

  if (flavors.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-4">Nenhum sabor de pizza encontrado. Adicione um novo sabor.</p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead className="text-center">Visível</TableHead> {/* Coluna de visibilidade */}
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {flavors.map((flavor) => (
            <TableRow key={flavor.id}>
              <TableCell className="font-medium">{flavor.name}</TableCell>
              <TableCell>{flavor.description || 'N/A'}</TableCell>
              <TableCell>{flavor.category}</TableCell>
              <TableCell className="text-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleVisibility(flavor.id, flavor.is_visible)}
                  disabled={isTogglingVisibility}
                  className="mx-auto"
                >
                  {flavor.is_visible ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4 text-red-500" />}
                </Button>
              </TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="outline" size="icon" onClick={() => onEditFlavor(flavor)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => setFlavorToDelete(flavor.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso excluirá permanentemente o sabor
                        <span className="font-bold"> {flavorToDelete ? flavors.find(f => f.id === flavorToDelete)?.name : ''}</span> e removerá seus dados de nossos servidores.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setFlavorToDelete(null)}>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                        {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default PizzaFlavorTable;