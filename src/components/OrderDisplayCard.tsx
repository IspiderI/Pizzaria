"use client";

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Label } from "@/components/ui/label";
import { Printer, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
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
  hasbacon?: boolean; // Corrigido para 'hasbacon'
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
  change_needed_for?: number;
  delivery_fee_applied?: number;
  order_items: OrderItem[];
}

interface OrderDisplayCardProps {
  order: Order;
  onStatusChange: (orderId: string, newStatus: Order['status']) => void;
  companyName: string;
}

const OrderDisplayCard = ({ order, onStatusChange, companyName }: OrderDisplayCardProps) => {
  const [currentStatus, setCurrentStatus] = useState<Order['status']>(order.status);
  const [pendingStatusChange, setPendingStatusChange] = useState<Order['status'] | null>(null);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSavingPdf, setIsSavingPdf] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleStatusSelect = (newStatus: Order['status']) => {
    if (newStatus === currentStatus) {
      return;
    }
    setPendingStatusChange(newStatus);
    setIsConfirmDialogOpen(true);
  };

  const handleConfirmStatusUpdate = async () => {
    if (!pendingStatusChange) return;

    setIsUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({ status: pendingStatusChange })
      .eq('id', order.id);

    if (error) {
      console.error("Erro ao atualizar status do pedido:", error);
      toast.error("Falha ao atualizar o status do pedido.");
    } else {
      setCurrentStatus(pendingStatusChange);
      onStatusChange(order.id, pendingStatusChange);
      toast.success(`Status do pedido ${order.id.substring(0, 8)}... atualizado para ${getStatusTranslation(pendingStatusChange)}.`);
    }
    setIsUpdating(false);
    setPendingStatusChange(null);
    setIsConfirmDialogOpen(false);
  };

  const handleCancelStatusUpdate = () => {
    setPendingStatusChange(null);
    setIsConfirmDialogOpen(false);
  };

  const generatePrintContent = (includeCompanyInfo: boolean) => {
    const formattedDate = new Date(order.created_at).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    let headerHtml = '';
    if (includeCompanyInfo) {
      headerHtml = `
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="font-size: 1.5rem; font-weight: bold; margin-bottom: 5px;">${companyName}</h1>
          <p>Pedido #${order.id.substring(0, 8)}</p>
          <p>${formattedDate}</p>
        </div>
      `;
    }

    const orderDetailsHtml = `
      <div class="card">
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h2 class="card-title" style="font-size: 1.25rem; font-weight: bold;">Pedido #${order.id.substring(0, 8)}...</h2>
          <span class="badge ${getStatusColorClasses(currentStatus)}" style="padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: 600;">${getStatusTranslation(currentStatus)}</span>
        </div>
        <div class="card-content" style="padding: 1.5rem; space-y: 1rem;">
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; font-size: 0.875rem;">
            <div><p style="font-weight: 500;">Cliente:</p><p>${order.customer_name}</p></div>
            <div><p style="font-weight: 500;">Telefone:</p><p>${order.customer_phone}</p></div>
            <div><p style="font-weight: 500;">Opção:</p><p>${order.delivery_option === 'delivery' ? 'Entrega' : 'Retirada'}</p></div>
            ${order.delivery_address ? `<div style="grid-column: span 2;"><p style="font-weight: 500;">Endereço:</p><p>${order.delivery_address}</p></div>` : ''}
            ${order.delivery_option === 'delivery' && order.delivery_fee_applied && order.delivery_fee_applied > 0 ?
              `<div style="grid-column: span 2;"><p style="font-weight: 500;">Taxa de Entrega:</p><p>R$ ${order.delivery_fee_applied.toFixed(2)}</p></div>` : ''
            }
            <div style="grid-column: span 2;"><p style="font-weight: 500;">Pagamento:</p><p>${formatPaymentMethod(order.payment_method)}</p>
              ${order.payment_method === 'cash' && order.change_needed_for !== null && order.change_needed_for !== undefined ?
                `<p style="font-size: 0.75rem; color: #64748b; font-style: italic;">(Troco para R$ ${order.change_needed_for.toFixed(2)})</p>` : ''
              }
            </div>
            ${order.notes ? `<div style="grid-column: span 2;"><p style="font-weight: 500;">Observações:</p><p style="color: #64748b; font-style: italic;">${order.notes}</p></div>` : ''}
            <div style="grid-column: span 2;"><p style="font-weight: 500;">Data/Hora do Pedido:</p><p>${formattedDate}</p></div>
          </div>

          <div class="separator" style="border-top: 1px dashed #e2e8f0; margin: 1rem 0;"></div>

          <div>
            <h4 style="font-weight: 600; margin-bottom: 0.5rem;">Itens:</h4>
            <ul style="list-style: none; padding: 0; margin: 0; space-y: 0.25rem; font-size: 0.875rem;">
              ${order.order_items.map((item) => `
                <li style="display: flex; flex-direction: column;">
                  <div style="display: flex; justify-content: space-between;">
                    <span>
                      ${item.quantity}x ${item.name}
                      ${item.selected_size ? ` (${item.selected_size})` : ''}
                      ${item.selected_flavors ? ` com ${item.selected_flavors}` : ''}
                      ${item.selected_border && item.selected_border !== "Sem Borda" ? ` (Borda: ${item.selected_border})` : ''}
                      ${item.hasbacon ? ` (c/ bacon)` : ''} <!-- Corrigido para 'hasbacon' -->
                    </span>
                    <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                  ${item.description ? `<p style="font-size: 0.75rem; color: #64748b; font-style: italic; margin-left: 1rem;">Ingredientes: ${item.description}</p>` : ''}
                </li>
              `).join('')}
            </ul>
          </div>

          <div class="separator" style="border-top: 1px dashed #e2e8f0; margin: 1rem 0;"></div>

          <div style="display: flex; justify-content: space-between; align-items: center; font-weight: bold; font-size: 1.125rem;">
            <span>Total:</span>
            <span>R$ ${order.total_price.toFixed(2)}</span>
          </div>
        </div>
      </div>
    `;
    return headerHtml + orderDetailsHtml;
  };

  const handlePrintBrowser = () => {
    const printContent = generatePrintContent(true); // Incluir informações da empresa
    const printWindow = window.open('', '_blank', 'width=800,height=600');

    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Imprimir Pedido ${order.id.substring(0, 8)}</title>
          <link rel="stylesheet" href="/src/globals.css">
          <style>
            body { margin: 20px; font-family: sans-serif; }
            .print-header { text-align: center; margin-bottom: 20px; }
            .print-header h1 { font-size: 1.5rem; font-weight: bold; margin-bottom: 5px; }
            .card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; box-shadow: none; }
            .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
            .card-title { font-size: 1.25rem; font-weight: bold; }
            .badge { padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: 600; }
            .separator { border-top: 1px dashed #e2e8f0; margin: 1rem 0; }
            .font-medium { font-weight: 500; }
            .italic { font-style: italic; }
            .text-muted-foreground { color: #64748b; }
            .text-xs { font-size: 0.75rem; }
            .text-lg { font-size: 1.125rem; }
            .font-bold { font-weight: bold; }
            /* Hide controls for printing */
            .print-hide { display: none !important; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.onload = () => {
        printWindow.print();
        printWindow.close();
      };
    } else {
      toast.error("Não foi possível abrir a janela de impressão. Verifique as configurações de pop-up.");
    }
  };

  const handleSavePdf = async () => {
    if (!cardRef.current) {
      toast.error("Não foi possível encontrar o conteúdo do pedido para salvar em PDF.");
      return;
    }

    setIsSavingPdf(true);
    toast.loading("Gerando PDF do pedido...", { id: 'pdf-toast' });

    try {
      // Create a temporary div to render the content for PDF
      const tempContainer = document.createElement('div');
      tempContainer.style.width = '210mm'; // A4 width
      tempContainer.style.padding = '20mm'; // A4 margins
      tempContainer.innerHTML = generatePrintContent(true); // Incluir informações da empresa

      document.body.appendChild(tempContainer); // Append to body to render for html2canvas

      const canvas = await html2canvas(tempContainer, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`pedido_${order.id.substring(0, 8)}.pdf`);
      toast.success("PDF gerado com sucesso!", { id: 'pdf-toast' });
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      toast.error("Falha ao gerar PDF do pedido.", { id: 'pdf-toast' });
    } finally {
      // Clean up the temporary container
      const tempContainer = document.body.querySelector('div[style*="210mm"]');
      if (tempContainer) {
        document.body.removeChild(tempContainer);
      }
      setIsSavingPdf(false);
    }
  };

  const getStatusColorClasses = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'in_preparation':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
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

  const formattedDate = new Date(order.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const getStatusTranslation = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'in_preparation': return 'Em Preparação';
      case 'completed': return 'Concluído';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  return (
    <Card ref={cardRef} className="w-full shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold">Pedido #{order.id.substring(0, 8)}...</CardTitle>
        <Badge className={getStatusColorClasses(currentStatus)}>{getStatusTranslation(currentStatus)}</Badge>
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
          {order.delivery_option === 'delivery' && order.delivery_fee_applied !== undefined && order.delivery_fee_applied > 0 && (
            <div className="col-span-2">
              <p className="font-medium">Taxa de Entrega:</p>
              <p>R$ {order.delivery_fee_applied.toFixed(2)}</p>
            </div>
          )}
          <div className="col-span-2">
            <p className="font-medium">Pagamento:</p>
            <p>{formatPaymentMethod(order.payment_method)}</p>
            {order.payment_method === 'cash' && order.change_needed_for !== null && order.change_needed_for !== undefined && (
              <p className="text-xs text-muted-foreground italic">
                (Troco para R$ {order.change_needed_for.toFixed(2)})
              </p>
            )}
          </div>
          {order.notes && (
            <div className="col-span-2">
              <p className="font-medium">Observações:</p>
              <p className="text-muted-foreground italic">{order.notes}</p>
            </div>
          )}
          <div className="col-span-2">
            <p className="font-medium">Data/Hora do Pedido:</p>
            <p>{formattedDate}</p>
          </div>
        </div>

        <Separator />

        <div>
          <h4 className="font-semibold mb-2">Itens:</h4>
          <ul className="space-y-1 text-sm">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex flex-col">
                <div className="flex justify-between">
                  <span>
                    {item.quantity}x {item.name}
                    {item.selected_size && ` (${item.selected_size})`}
                    {item.selected_flavors && ` com ${item.selected_flavors}`}
                    {item.selected_border && item.selected_border !== "Sem Borda" && ` (Borda: ${item.selected_border})`}
                    {item.hasbacon && ` (c/ bacon)`} {/* Corrigido para 'hasbacon' */}
                  </span>
                  <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                {item.description && (
                  <p className="text-xs text-muted-foreground italic ml-4">
                    Ingredientes: {item.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        <div className="flex justify-between items-center font-bold text-lg">
          <span>Total:</span>
          <span>R$ {order.total_price.toFixed(2)}</span>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 pt-4 print-hide">
        <div className="flex items-center gap-2 w-full">
          <Label htmlFor={`status-select-${order.id}`} className="sr-only">Atualizar Status</Label>
          <Select value={currentStatus} onValueChange={handleStatusSelect} disabled={isUpdating}>
            <SelectTrigger id={`status-select-${order.id}`} className="w-full">
              <SelectValue placeholder="Atualizar Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="in_preparation">Em Preparação</SelectItem>
              <SelectItem value="completed">Concluído</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 w-full">
          <Button onClick={handlePrintBrowser} className="flex-1" variant="outline">
            <Printer className="mr-2 h-4 w-4" /> Imprimir
          </Button>
          <Button onClick={handleSavePdf} disabled={isSavingPdf} className="flex-1">
            <Download className="mr-2 h-4 w-4" /> {isSavingPdf ? 'Salvando...' : 'Salvar PDF'}
          </Button>
        </div>
      </CardFooter>

      <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Mudança de Status?</AlertDialogTitle>
            <AlertDialogDescription>
              Você está prestes a mudar o status do pedido de <span className="font-bold">"{getStatusTranslation(currentStatus)}"</span> para <span className="font-bold">"{getStatusTranslation(pendingStatusChange || 'pending')}"</span>.
              Tem certeza que deseja prosseguir?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelStatusUpdate}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmStatusUpdate} disabled={isUpdating}>
              {isUpdating ? 'Atualizando...' : 'Confirmar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default OrderDisplayCard;