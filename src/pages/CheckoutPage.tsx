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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"; // Import RadioGroup components

const CheckoutPage = () => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'pickup'>('delivery'); // 'delivery' ou 'pickup'
  const [customerStreet, setCustomerStreet] = useState('');
  const [customerNumber, setCustomerNumber] = useState('');
  const [customerNeighborhood, setCustomerNeighborhood] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [notes, setNotes] = useState('');

  const handleSendOrder = () => {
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

    let orderDetails = `*Novo Pedido de Pizza!* 🍕\n\n`;
    orderDetails += `*Cliente:* ${customerName}\n`;
    orderDetails += `*Telefone:* ${customerPhone}\n`;
    orderDetails += `*Opção:* ${deliveryOption === 'delivery' ? 'Entrega' : 'Retirada no Local'}\n`;

    if (deliveryOption === 'delivery') {
      orderDetails += `*Endereço de Entrega:*\n`;
      orderDetails += `  Rua: ${customerStreet}, Nº ${customerNumber}\n`;
      orderDetails += `  Bairro: ${customerNeighborhood}\n`;
      orderDetails += `  Cidade: ${customerCity}\n\n`;
    } else {
      orderDetails += `\n`; // Adiciona uma linha em branco para separar
    }
    
    orderDetails += `*Itens do Pedido:*\n`;
    cartItems.forEach((item) => {
      orderDetails += `- ${item.quantity}x ${item.name} ${item.selectedSize ? `(${item.selectedSize})` : ''} (R$ ${(item.price * item.quantity).toFixed(2)})\n`;
    });
    orderDetails += `\n*Total:* R$ ${getTotalPrice().toFixed(2)}\n`;
    if (notes) {
      orderDetails += `*Observações:* ${notes}\n`;
    }
    orderDetails += `\n_Este pedido foi gerado pelo sistema de cardápio online._`;

    // Altere este número para o número de WhatsApp da pizzaria (código do país + DDD + número, sem espaços ou caracteres especiais)
    const pizzeriaWhatsappNumber = "5511999999999"; // Exemplo: +55 11 99999-9999 (Brasil)
    const whatsappUrl = `https://wa.me/${pizzeriaWhatsappNumber}?text=${encodeURIComponent(orderDetails)}`;

    window.open(whatsappUrl, '_blank');
    clearCart();
    toast.success("Pedido enviado para o WhatsApp! Aguarde a confirmação da pizzaria.");
    navigate('/'); // Redirect to home after sending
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
                <div key={`${item.id}-${item.selectedSize || ''}`} className="flex justify-between items-center">
                  <span>{item.quantity}x {item.name} {item.selectedSize && `(${item.selectedSize})`}</span>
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
            <CardTitle>Detalhes para o Pedido</CardTitle>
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
                className="flex flex-col space-y-1"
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
                <Separator />
                <h3 className="text-lg font-semibold">Endereço de Entrega</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="street">Rua</Label>
                    <Input
                      id="street"
                      placeholder="Nome da Rua"
                      value={customerStreet}
                      onChange={(e) => setCustomerStreet(e.target.value)}
                      required={deliveryOption === 'delivery'}
                    />
                  </div>
                  <div>
                    <Label htmlFor="number">Número</Label>
                    <Input
                      id="number"
                      placeholder="Número"
                      value={customerNumber}
                      onChange={(e) => setCustomerNumber(e.target.value)}
                      required={deliveryOption === 'delivery'}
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
                    required={deliveryOption === 'delivery'}
                  />
                </div>
                <div>
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    placeholder="Nome da Cidade"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    required={deliveryOption === 'delivery'}
                  />
                </div>
              </>
            )}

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
            <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={handleSendOrder}>
              <MessageSquare className="mr-2 h-5 w-5" /> Enviar Pedido via WhatsApp
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;