"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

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
  payment_method?: string; // Adiciona o método de pagamento
  order_items: OrderItem[];
}

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: string, newStatus: string) => void;
}

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'pending':
      return 'default';
    case 'preparing':
      return 'secondary';
    case 'delivered':
      return 'secondary';
    case 'cancelled':
      return 'destructive';
    default:
      return 'default';
  }
};

const formatPaymentMethod = (method?: string) => {
  switch (method) {
    case 'cash':
      return 'Dinheiro';
    case 'credit_card':
      return 'Cartão de Crédito';
    case 'debit_card':
      return 'Cartão de Débito';
    default:
      return 'Não especificado';
  }
};

const OrderCard = ({ order, onUpdateStatus }: OrderCardProps) => {
  const formattedDate = new Date(order.created_at).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          Pedido #{order.id.substring(0, 8)}
          <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
        </CardTitle>
        <CardDescription>Realizado em: {formattedDate}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm font-medium">Cliente: {order.customer_name}</p>
        <p className="text-sm text-muted-foreground">Telefone: {order.customer_phone}</p>
        <p className="text-sm text-muted-foreground">Opção: {order.delivery_option === 'delivery' ? 'Entrega' : 'Retirada'}</p>
        {order.delivery_option === 'delivery' && order.delivery_address && (
          <p className="text-sm text-muted-foreground">Endereço: {order.delivery_address}</p>
        )}
        {order.notes && (
          <p className="text-sm text-muted-foreground">Obs: {order.notes}</p>
        )}
        <p className="text-sm text-muted-foreground">Pagamento: {formatPaymentMethod(order.payment_method)}</p> {/* Exibe o método de pagamento */}

        <Separator className="my-4" />

        <h4 className="font-semibold mb-2">Itens:</h4>
        <ul className="space-y-1 text-sm">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.quantity}x {item.name} {item.selected_size && `(${item.selected_size})`}</span>
              <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <Separator className="my-4" />
        <div className="flex justify-between font-bold text-lg">
          <span>Total:</span>
          <span>R$ {order.total_price.toFixed(2)}</span>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <Select value={order.status} onValueChange={(value) => onUpdateStatus(order.id, value)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Atualizar Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pendente</SelectItem>
            <SelectItem value="preparing">Em Preparação</SelectItem>
            <SelectItem value="delivered">Entregue</SelectItem>
            <SelectItem value="cancelled">Cancelado</SelectItem>
          </SelectContent>
        </Select>
      </CardFooter>
    </Card>
  );
};

export default OrderCard;