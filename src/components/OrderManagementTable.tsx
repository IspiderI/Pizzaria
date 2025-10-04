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
import { format, startOfDay, endOfDay } from 'date-fns'; // Importar startOfDay e endOfDay
import { ptBR } from 'date-fns/locale';
import { Loader2, Trash2, RefreshCw } from 'lucide-react'; // Importar RefreshCw
import { Button } from '@/components/ui/button';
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
import { DatePicker } from '@/components/DatePicker'; // Importar DatePicker
import { Input } from '@/components/ui/input'; // Importar Input para o campo de busca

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
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState(''); // Novo estado para o termo de busca

  const fetchOrders = async (showToast = true) => {
    setIsLoading(true);
    setError(null);
    let query = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (startDate) {
      query = query.gte('created_at', format(startOfDay(startDate), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"));
    }
    if (endDate) {
      query = query.lte('created_at', format(endOfDay(endDate), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"));
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching orders:", error);
      setError("Falha ao carregar pedidos.");
      toast.error("Falha ao carregar pedidos.");
    } else {
      setOrders(data as Order[]);
      if (showToast) {
        toast.success("Pedidos carregados com sucesso!");
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchOrders(false); // Não mostra toast na carga inicial ou ao mudar datas
  }, [startDate, endDate]);

  useEffect(() => {
    // Configura o listener em tempo real para novos pedidos e exclusões
    const channel = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        console.log('Novo pedido recebido em tempo real:', payload.new);
        setOrders((prevOrders) => [payload.new as Order, ...prevOrders].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        toast.success(`Novo pedido recebido de ${payload.new.customer_name}!`);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'orders' }, (payload) => {
        console.log('Real-time DELETE event received for order:', payload.old.id); // Log mais específico
        setOrders((prevOrders) => prevOrders.filter(order => order.id !== payload.old.id));
        toast.success(`Pedido ${payload.old.id.substring(0, 8)}... excluído automaticamente.`); // Toast mais explícito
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
      // Removido o toast.success aqui. A atualização da UI e o toast de sucesso
      // serão feitos pelo listener em tempo real.
    }
    setIsDeleting(false);
    setOrderToDelete(null);
  };

  const filteredOrders = orders.filter(order =>
    order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer_phone.includes(searchTerm) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <Input
          type="text"
          placeholder="Buscar por nome, telefone ou ID do pedido..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <DatePicker
          date={startDate}
          setDate={setStartDate}
          placeholder="Data Inicial"
          className="w-full md:w-auto"
        />
        <DatePicker
          date={endDate}
          setDate={setEndDate}
          placeholder="Data Final"
          className="w-full md:w-auto"
        />
        <Button onClick={() => fetchOrders(true)} disabled={isLoading} className="w-full md:w-auto">
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      {isLoading && (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="ml-2 text-muted-foreground">Carregando pedidos...</p>
        </div>
      )}

      {error && <p className="text-center text-red-500">{error}</p>}

      {!isLoading && !error && filteredOrders.length === 0 ? (
        <p className="text-center text-muted-foreground py-4">
          Nenhum pedido encontrado com os filtros aplicados.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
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
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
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
                          onClick={() => setOrderToDelete(order.id)}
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
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default OrderManagementTable;