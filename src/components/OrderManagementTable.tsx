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
import { Loader2 } from 'lucide-react';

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

    // Configura o listener em tempo real para novos pedidos
    const channel = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        console.log('Novo pedido recebido:', payload.new);
        setOrders((prevOrders) => [payload.new as Order, ...prevOrders]);
        toast.success(`Novo pedido recebido de ${payload.new.customer_name}!`);
      })
      .subscribe();

    // Limpa o listener quando o componente é desmontado
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-muted-foreground">Carregando pedidos...</p>
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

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
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="text-center text-muted-foreground py-4">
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
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrderManagementTable;