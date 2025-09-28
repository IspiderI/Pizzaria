"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Label } from "@/components/ui/label"; // Importação adicionada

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
  customer_name: string;
  customer_phone: string;
  delivery_option: 'delivery' | 'pickup';
  delivery_address?: string;
  notes?: string;
  total_price: number;
  status: 'pending' | 'completed' | 'cancelled';
  payment_method: 'cash' | 'credit_card' | 'debit_card';
  created_at: string;
  order_items: OrderItem[];
}

interface OrderDisplayCardProps {
  order: Order;
  onStatusChange: (orderId: string, newStatus: Order['status']) => void;
}

const OrderDisplayCard = ({ order, onStatusChange }: OrderDisplayCardProps) => {
  const [currentStatus, setCurrentStatus] = useState<Order['status']>(order.status);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async (newStatus: Order['status']) => {
    setIsUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', order.id);

    if (error) {
      console.error("Erro ao atualizar status do pedido:", error);
      toast.error("Falha ao atualizar o status do pedido.");
    } else {
      setCurrentStatus(newStatus);
      onStatusChange(order.id, newStatus);
      toast.success(`Status do pedido ${order.id.substring(0, 8)}... atualizado para ${newStatus}.`);
    }
    setIsUpdating(false);
  };

  const getStatusVariant = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'completed':
        return 'secondary'; // Alterado de 'success' para 'secondary'
      case 'cancelled':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const formatPaymentMethod = (method: Order['payment_method']) => {
    switch (method) {
      case 'cash': return 'Dinheiro';
      case 'credit_card': return 'Cartão de Crédito';
      case 'debit_card': return 'Cartão de Débito';
      default: return method;
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold">Pedido #{order.id.substring(0, 8)}...</CardTitle>
        <Badge variant={getStatusVariant(currentStatus)}>{currentStatus.toUpperCase()}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="font-medium">Cliente:</p>
            <p>{order.customer_name}</p>
          </div>
          <div>
            <p className="font-medium">Telefone:</p>
            <p>{order.customer_phone}</p>
          </div>
          <div>
            <p className="font-medium">Opção:</p>
            <p>{order.delivery_option === 'delivery' ? 'Entrega' : 'Retirada'}</p>
          </div>
          {order.delivery_address && (
            <div className="col-span-2">
              <p className="font-medium">Endereço:</p>
              <p>{order.delivery_address}</p>
            </div>
          )}
          <div className="col-span-2">
            <p className="font-medium">Pagamento:</p>
            <p>{formatPaymentMethod(order.payment_method)}</p>
          </div>
          {order.notes && (
            <div className="col-span-2">
              <p className="font-medium">Observações:</p>
              <p className="text-muted-foreground italic">{order.notes}</p>
            </div>
          )}
        </div>

        <Separator />

        <div>
          <h4 className="font-semibold mb-2">Itens:</h4>
          <ul className="space-y-1 text-sm">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>{item.quantity}x {item.name} {item.selected_size && `(${item.selected_size})`}</span>
                <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        <div className="flex justify-between items-center font-bold text-lg">
          <span>Total:</span>
          <span>R$ {order.total_price.toFixed(2)}</span>
        </div>

        <div className="flex items-center gap-2">
          <Label htmlFor={`status-select-${order.id}`} className="sr-only">Atualizar Status</Label>
          <Select value={currentStatus} onValueChange={handleStatusUpdate} disabled={isUpdating}>
            <SelectTrigger id={`status-select-${order.id}`} className="w-full">
              <SelectValue placeholder="Atualizar Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="completed">Concluído</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderDisplayCard;