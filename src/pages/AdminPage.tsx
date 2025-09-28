"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/context/SessionContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { LogOut, RefreshCw } from 'lucide-react';
import OrderCard from '@/components/OrderCard'; // Componente para exibir um único pedido

interface OrderItem {
  id: string;
  name: string;
  selected_size?: string;
  quantity: number;
  price: number;
  image?: string;
}

interface Order {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_option: string;
  delivery_address: string | null;
  notes: string | null;
  total_price: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
}

const AdminPage = () => {
  const { user, isLoading: isSessionLoading } = useSession();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);

  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id, name, selected_size, quantity, price, image
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
      toast.error("Erro ao carregar pedidos.");
      setOrders([]);
    } else {
      setOrders(data as Order[]);
    }
    setIsLoadingOrders(false);
  };

  useEffect(() => {
    if (!isSessionLoading && user?.role === 'admin') {
      fetchOrders();
    }
  }, [isSessionLoading, user]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Erro ao fazer logout.");
      console.error("Logout error:", error);
    } else {
      toast.success("Logout realizado com sucesso!");
      navigate('/login');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      toast.error("Erro ao atualizar status do pedido.");
      console.error("Update status error:", error);
    } else {
      toast.success("Status do pedido atualizado!");
      fetchOrders(); // Recarrega os pedidos para refletir a mudança
    }
  };

  if (isSessionLoading || isLoadingOrders) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando painel administrativo...</p>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Acesso Negado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Você não tem permissão para acessar esta área.</p>
            <Button onClick={() => navigate('/')}>Voltar ao Início</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-foreground">Painel Administrativo</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchOrders}>
            <RefreshCw className="mr-2 h-4 w-4" /> Atualizar Pedidos
          </Button>
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Sair
          </Button>
        </div>
      </header>

      <Separator className="mb-6" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground text-lg">Nenhum pedido encontrado.</p>
        ) : (
          orders.map((order) => (
            <OrderCard key={order.id} order={order} onUpdateStatus={handleUpdateOrderStatus} />
          ))
        )}
      </div>
    </div>
  );
};

export default AdminPage;