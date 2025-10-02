"use client";

import React, { useState, useEffect } from 'react';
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
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Loader2, Trash2 } from 'lucide-react'; // Importar Trash2
import { Button } from '@/components/ui/button'; // Importar Button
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
} from "@/components/ui/alert-dialog"; // Importar AlertDialog components

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_option: string;
  delivery_address?: string;
  notes?: string;
  total_price: number;
  status: string;
  created_at: string;
  payment_method?: string;
  delivery_fee_applied?: number;
  change_needed_for?: number;
}

const OrderManagementTable = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null); // Estado para o ID do pedido a ser excluído
  const [isDeleting, setIsDeleting] = useState(false); // Estado para controlar o carregamento da exclusão

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
      setError("Falha ao carregar pedidos.");
      toast.error("Falha ao carregar pedidos.");
    } else {
      setOrders(data as Order[]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchOrders();

    // Configura o listener em tempo real para novos pedidos e exclusões
    const channel = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        console.log('Novo pedido recebido:', payload.new);
        setOrders((prevOrders) => [payload.new as Order, ...prevOrders].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        toast.success(`Novo pedido recebido de ${payload.new.customer_name}!`);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'orders' }, (payload) => {
        console.log('Pedido excluído:', payload.old.id);
        setOrders((prevOrders) => prevOrders.filter(order => order.id !== payload.old.id));
        toast.info(`Pedido ${payload.old.id.substring(0, 8)}... foi excluído.`);
      })
      .subscribe();

    // Limpa o listener quando o componente é desmontado
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;

    setIsDeleting(true);
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderToDelete);

    if (error) {
      console.error("Erro ao excluir pedido:", error);
      toast.error("Falha ao excluir pedido.");
    } else {
      toast.success("Pedido excluído com sucesso!");
      // A atualização da UI será feita pelo listener em tempo real
    }
    setIsDeleting(false);
    setOrderToDelete(null); // Limpa o estado após a tentativa de exclusão
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID do Pedido</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Telefone</TableHead>
            <TableHead>Entrega</TableHead>
            <TableHead>Endereço</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Método Pagamento</TableHead>
            <TableHead>Troco Para</TableHead>
            <TableHead>Data</TableHead>
            <TableHead className="text-right">Ações</TableHead> {/* Nova coluna para ações */}
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={11} className="text-center text-muted-foreground py-4">
                Nenhum pedido encontrado.
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.id.substring(0, 8)}...</TableCell>
                <TableCell>{order.customer_name}</TableCell>
                <TableCell>{order.customer_phone}</TableCell>
                <TableCell>{order.delivery_option}</TableCell>
                <TableCell>{order.delivery_address || 'N/A'}</TableCell>
                <TableCell>R$ {order.total_price.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={order.status === 'pending' ? 'destructive' : 'default'}>
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell>{order.payment_method || 'N/A'}</TableCell>
                <TableCell>{order.change_needed_for ? `R$ ${order.change_needed_for.toFixed(2)}` : 'N/A'}</TableCell>
                <TableCell>{format(new Date(order.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}</TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => setOrderToDelete(order.id)} // Define o pedido a ser excluído
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação não pode ser desfeita. Isso excluirá permanentemente o pedido
                          <span className="font-bold"> {orderToDelete ? orderToDelete.substring(0, 8) + '...' : ''}</span> e removerá seus dados de nossos servidores.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setOrderToDelete(null)}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteOrder} disabled={isDeleting}>
                          {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrderManagementTable;