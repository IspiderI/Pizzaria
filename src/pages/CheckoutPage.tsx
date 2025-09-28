"use client";

import React, { useState } from 'react';
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from '@/integrations/supabase/client';

const CheckoutPage = () => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'pickup'>('delivery');
  const [customerStreet, setCustomerStreet] = useState('');
  const [customerNumber, setCustomerNumber] = useState('');
  const [customerNeighborhood, setCustomerNeighborhood] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'credit_card' | 'debit_card'>('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendOrder = async () => {
    if (cartItems.length === 0) {
      toast.error("Seu carrinho está vazio. Adicione itens antes de finalizar.");
      return;
    }
    if (!customerName || !customerPhone) {
      toast.error("Por favor, preencha seu nome e telefone.");
      return;
    }

    if (deliveryOption === 'delivery' && (!customerStreet || !customerNumber || !customerNeighborhood || !customerCity)) {
      toast.error("Por favor, preencha todos os detalhes do endereço para entrega.");
      return;
    }

    setIsSubmitting(true);

    const deliveryAddress = deliveryOption === 'delivery'
      ? `Rua: ${customerStreet}, Nº ${customerNumber}, Bairro: ${customerNeighborhood}, Cidade: ${customerCity}`
      : null;

    try {
      // 1. Salvar o pedido no Supabase
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: null,
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_option: deliveryOption,
          delivery_address: deliveryAddress,
          notes: notes,
          total_price: getTotalPrice(),
          status: 'pending',
          payment_method: paymentMethod,
        })
        .select()
        .single();

      if (orderError) {
        throw orderError;
      }

      // 2. Salvar os itens do pedido, incluindo a descrição, a borda e os sabores
      const orderItemsToInsert = cartItems.map(item => ({
        order_id: orderData.id,
        item_id: item.id, // Para pizzas, será o baseId
        name: item.name,
        selected_size: item.selectedSize,
        selected_border: item.selectedBorder?.name,
        selected_flavors: item.selectedFlavors?.map(f => f.name).join(', ') || null, // Salvar sabores como string
        quantity: item.quantity,
        price: item.price,
        image: item.image,
        description: item.description,
      }));

      const { error: orderItemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (orderItemsError) {
        throw orderItemsError;
      }

      // 3. Gerar e enviar mensagem para o WhatsApp
      let orderDetails = `*Novo Pedido de Pizza!* 🍕\n\n`;
      orderDetails += `*Cliente:* ${customerName}\n`;
      orderDetails += `*Telefone:* ${customerPhone}\n`;
      orderDetails += `*Opção:* ${deliveryOption === 'delivery' ? 'Entrega' : 'Retirada'}\n`;

      if (deliveryOption === 'delivery' && deliveryAddress) {
        orderDetails += `*Endereço de Entrega:*\n`;
        orderDetails += `  ${deliveryAddress}\n\n`;
      } else {
        orderDetails += `\n*Retirada no Local*\n\n`;
      }
      
      orderDetails += `*Itens do Pedido:*\n`;
      cartItems.forEach((item) => {
        orderDetails += `- ${item.quantity}x ${item.name}`;
        if (item.selectedSize) orderDetails += ` (${item.selectedSize})`;
        if (item.selectedFlavors && item.selectedFlavors.length > 0) {
          orderDetails += ` com ${item.selectedFlavors.map(f => f.name).join(', ')}`;
        }
        if (item.selectedBorder && item.selectedBorder.name !== "Sem Borda") orderDetails += ` (Borda: ${item.selectedBorder.name})`;
        orderDetails += ` (R$ ${(item.price * item.quantity).toFixed(2)})\n`;
        if (item.description) {
          orderDetails += `  _Ingredientes: ${item.description}_\n`;
        }
      });
      orderDetails += `\n*Total:* R$ ${getTotalPrice().toFixed(2)}\n`;
      orderDetails += `*Forma de Pagamento:* ${paymentMethod === 'cash' ? 'Dinheiro' : paymentMethod === 'credit_card' ? 'Cartão de Crédito' : 'Cartão de Débito'}\n`;
      if (notes) {
        orderDetails += `*Observações:* ${notes}\n`;
      }
      orderDetails += `\n_Este pedido foi gerado pelo sistema de cardápio online._`;

      const pizzeriaWhatsappNumber = "5511999999999"; // Altere para o número de WhatsApp da pizzaria
      const whatsappUrl = `https://wa.me/${pizzeriaWhatsappNumber}?text=${encodeURIComponent(orderDetails)}`;

      window.open(whatsappUrl, '_blank');
      clearCart();
      toast.success("Pedido enviado e salvo! Aguarde a confirmação da pizzaria.");
      navigate('/'); // Redirect to home after sending
    } catch (error: any) {
      console.error("Erro ao finalizar pedido:", error);
      toast.error(`Erro ao finalizar pedido: ${error.message || 'Tente novamente.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Carrinho Vazio</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Parece que você não adicionou nenhuma pizza ao seu carrinho.</p>
            <Link to="/">
              <Button>Voltar ao Cardápio</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao Cardápio
      </Button>
      <h1 className="text-3xl font-bold mb-6 text-center">Finalizar Pedido</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Seu Pedido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.uniqueId} className="flex justify-between items-center">
                  <span>
                    {item.quantity}x {item.name}
                    {item.selectedSize && ` (${item.selectedSize})`}
                    {item.selectedFlavors && item.selectedFlavors.length > 0 && (
                      ` com ${item.selectedFlavors.map(f => f.name).join(', ')}`
                    )}
                    {item.selectedBorder && item.selectedBorder.name !== "Sem Borda" && ` (Borda: ${item.selectedBorder.name})`}
                  </span>
                  <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-bold text-xl">
              <span>Total:</span>
              <span>R$ {getTotalPrice().toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalhes para Contato e Entrega</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Seu Nome</Label>
              <Input
                id="name"
                placeholder="Nome Completo"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="phone">Telefone (WhatsApp)</Label>
              <Input
                id="phone"
                placeholder="(XX) XXXXX-XXXX"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Opção de Recebimento</Label>
              <RadioGroup
                defaultValue="delivery"
                value={deliveryOption}
                onValueChange={(value: 'delivery' | 'pickup') => setDeliveryOption(value)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery">Entrega</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup">Retirada no Local</Label>
                </div>
              </RadioGroup>
            </div>

            {deliveryOption === 'delivery' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="street">Rua</Label>
                    <Input
                      id="street"
                      placeholder="Nome da Rua"
                      value={customerStreet}
                      onChange={(e) => setCustomerStreet(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="number">Número</Label>
                    <Input
                      id="number"
                      placeholder="Número"
                      value={customerNumber}
                      onChange={(e) => setCustomerNumber(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="neighborhood">Bairro</Label>
                  <Input
                    id="neighborhood"
                    placeholder="Nome do Bairro"
                    value={customerNeighborhood}
                    onChange={(e) => setCustomerNeighborhood(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    placeholder="Nome da Cidade"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label>Forma de Pagamento</Label>
              <RadioGroup
                defaultValue="cash"
                value={paymentMethod}
                onValueChange={(value: 'cash' | 'credit_card' | 'debit_card') => setPaymentMethod(value)}
                className="flex flex-col gap-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash">Dinheiro</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="credit_card" id="credit_card" />
                  <Label htmlFor="credit_card">Cartão de Crédito</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="debit_card" id="debit_card" />
                  <Label htmlFor="debit_card">Cartão de Débito</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="notes">Observações (Opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Ex: Sem cebola, massa fina, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={handleSendOrder} disabled={isSubmitting}>
              {isSubmitting ? 'Enviando...' : <><MessageSquare className="mr-2 h-5 w-5" /> Enviar Pedido via WhatsApp</>}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;