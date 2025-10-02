"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import OrderDisplayCard from '@/components/OrderDisplayCard';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DatePicker } from '@/components/DatePicker';
import { format, startOfDay, endOfDay } from 'date-fns';
import PageBackground from '@/components/PageBackground';

interface OrderItem {
  id: string;
  name: string;
  selected_size?: string;
  selected_border?: string;
  selected_flavors?: string;
  quantity: number;
  price: number;
  image?: string;
  description?: string;
}

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_option: 'delivery' | 'pickup';
  delivery_address?: string;
  notes?: string;
  total_price: number;
  status: 'pending' | 'in_preparation' | 'completed' | 'cancelled';
  payment_method: 'cash' | 'credit_card' | 'debit_card';
  created_at: string;
  change_needed_for?: number; // Adicionar a nova propriedade
  order_items: OrderItem[];
}

interface CompanyInfo {
  id: string;
  logo_url?: string;
  company_name: string;
  company_address?: string;
  company_phone?: string;
  obs_text?: string;
}

const FinancialControlPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null); // Estado para informações da empresa
  const navigate = useNavigate();

  const fetchCompanyInfo = async () => {
    const { data, error } = await supabase
      .from('company_info')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error("Erro ao buscar informações da empresa:", error);
      toast.error("Falha ao carregar informações da empresa.");
    } else if (data) {
      setCompanyInfo(data as CompanyInfo);
    }
  };

  const fetchOrders = async (showToast = true) => {
    setIsLoading(true);
    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id, item_id, name, selected_size, selected_border, selected_flavors, quantity, price, image, description
        )
      `)
      .order('created_at', { ascending: false });

    if (startDate) {
      query = query.gte('created_at', format(startOfDay(startDate), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"));
    }
    if (endDate) {
      query = query.lte('created_at', format(endOfDay(endDate), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"));
    }

    const { data, error } = await query;

    if (error) {
      console.error("Erro ao buscar pedidos:", error);
      toast.error("Falha ao carregar pedidos.");
      setOrders([]);
    } else {
      setOrders(data as Order[]);
      if (showToast) {
        toast.success("Pedidos carregados com sucesso!");
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchCompanyInfo(); // Fetch company info on mount
    fetchOrders(); // Initial fetch
  }, [startDate, endDate]);

  // Realtime subscription for new orders
  useEffect(() => {
    const channel = supabase
      .channel('orders_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        async (payload) => {
          console.log('Novo pedido recebido em tempo real:', payload.new);
          const newOrderId = (payload.new as Order).id;

          // Fetch the complete new order with its items
          const { data: newOrderData, error: newOrderError } = await supabase
            .from('orders')
            .select(`
              *,
              order_items (
                id, item_id, name, selected_size, selected_border, selected_flavors, quantity, price, image, description
              )
            `)
            .eq('id', newOrderId)
            .single();

          if (newOrderError) {
            console.error("Erro ao buscar detalhes do novo pedido:", newOrderError);
            toast.error("Falha ao carregar detalhes do novo pedido.");
            return;
          }

          if (newOrderData) {
            setOrders(prevOrders => {
              // Add the new order to the beginning of the list and sort by created_at descending
              // Ensure no duplicates if fetchOrders runs concurrently
              if (!prevOrders.some(order => order.id === newOrderData.id)) {
                const updatedOrders = [newOrderData as Order, ...prevOrders];
                return updatedOrders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
              }
              return prevOrders;
            });
            toast.info("Novo pedido recebido!");
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // Empty dependency array means it runs once on mount

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    setOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
  };

  const filteredOrders = orders.filter(order =>
    order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer_phone.includes(searchTerm) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.order_items.some(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const pendingOrders = filteredOrders.filter(order => order.status === 'pending');
  const inPreparationOrders = filteredOrders.filter(order => order.status === 'in_preparation');
  const completedOrders = filteredOrders.filter(order => order.status === 'completed');
  const cancelledOrders = filteredOrders.filter(order => order.status === 'cancelled');

  const totalRevenue = completedOrders.reduce((sum, order) => sum + order.total_price, 0);
  const totalPendingRevenue = pendingOrders.reduce((sum, order) => sum + order.total_price, 0);
  const totalInPreparationRevenue = inPreparationOrders.reduce((sum, order) => sum + order.total_price, 0);
  const totalCancelledRevenue = cancelledOrders.reduce((sum, order) => sum + order.total_price, 0);

  return (
    <PageBackground>
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Button>
          <h1 className="text-3xl font-bold">Controle Financeiro de Pedidos</h1>
          <Button variant="outline" onClick={() => fetchOrders(true)} disabled={isLoading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>

        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <Input
            type="text"
            placeholder="Buscar por nome, telefone, ID do pedido ou item..."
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
        </div>

        <div className="mb-6 p-4 bg-card rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-2">Resumo Financeiro</h2>
          <p className="text-lg">Total de Pedidos Concluídos: <span className="font-bold text-green-600">R$ {totalRevenue.toFixed(2)}</span></p>
          <p className="text-lg">Total de Pedidos Em Preparação: <span className="font-bold text-blue-600">R$ {totalInPreparationRevenue.toFixed(2)}</span></p>
          <p className="text-lg">Total de Pedidos Pendentes: <span className="font-bold text-yellow-600">R$ {totalPendingRevenue.toFixed(2)}</span></p>
          <p className="text-lg">Total de Pedidos Cancelados: <span className="font-bold text-red-600">R$ {totalCancelledRevenue.toFixed(2)}</span></p>
        </div>

        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending">Pendentes ({pendingOrders.length})</TabsTrigger>
            <TabsTrigger value="in_preparation">Em Preparação ({inPreparationOrders.length})</TabsTrigger>
            <TabsTrigger value="completed">Concluídos ({completedOrders.length})</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelados ({cancelledOrders.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="pending" className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-[300px] w-full rounded-lg" />
                ))}
              </div>
            ) : pendingOrders.length === 0 ? (
              <p className="text-center text-muted-foreground">Nenhum pedido pendente encontrado.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingOrders.map((order) => (
                  <OrderDisplayCard key={order.id} order={order} onStatusChange={handleStatusChange} companyName={companyInfo?.company_name || 'Pizzaria'} />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="in_preparation" className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-[300px] w-full rounded-lg" />
                ))}
              </div>
            ) : inPreparationOrders.length === 0 ? (
              <p className="text-center text-muted-foreground">Nenhum pedido em preparação encontrado.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {inPreparationOrders.map((order) => (
                  <OrderDisplayCard key={order.id} order={order} onStatusChange={handleStatusChange} companyName={companyInfo?.company_name || 'Pizzaria'} />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="completed" className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-[300px] w-full rounded-lg" />
                ))}
              </div>
            ) : completedOrders.length === 0 ? (
              <p className="text-center text-muted-foreground">Nenhum pedido concluído encontrado.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedOrders.map((order) => (
                  <OrderDisplayCard key={order.id} order={order} onStatusChange={handleStatusChange} companyName={companyInfo?.company_name || 'Pizzaria'} />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="cancelled" className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-[300px] w-full rounded-lg" />
                ))}
              </div>
            ) : cancelledOrders.length === 0 ? (
              <p className="text-center text-muted-foreground">Nenhum pedido cancelado encontrado.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cancelledOrders.map((order) => (
                  <OrderDisplayCard key={order.id} order={order} onStatusChange={handleStatusChange} companyName={companyInfo?.company_name || 'Pizzaria'} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </PageBackground>
  );
};

export default FinancialControlPage;