"use client";

import React, { useState, useEffect, useRef } from 'react';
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

interface DeliveryNeighborhood {
  id: string;
  name: string;
  delivery_fee: number;
  is_active: boolean;
}

// Função utilitária para normalizar strings (remover acentos e converter para minúsculas)
const normalizeString = (str: string) => {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
};

const CheckoutPage = () => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'pickup'>('delivery');
  const [customerCep, setCustomerCep] = useState(''); // Novo estado para o CEP
  const [customerStreet, setCustomerStreet] = useState('');
  const [customerNumber, setCustomerNumber] = useState('');
  const [customerNeighborhood, setCustomerNeighborhood] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'credit_card' | 'debit_card'>('cash');
  const [trocoOption, setTrocoOption] = useState<'no_change' | 'needs_change'>('no_change'); // Novo estado para opção de troco
  const [changeAmount, setChangeAmount] = useState(''); // Novo estado para o valor do troco
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cepError, setCepError] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0); // Estado para a taxa de entrega
  const [isCepLoading, setIsCepLoading] = useState(false);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchAddressByCep = async (cep: string) => {
    const cleanedCep = cep.replace(/\D/g, '');
    if (cleanedCep.length !== 8) {
      setCepError('CEP deve ter 8 dígitos.');
      setCustomerStreet('');
      setCustomerNumber('');
      setCustomerNeighborhood('');
      setCustomerCity('');
      setDeliveryFee(0);
      return;
    }

    setCepError('');
    setIsCepLoading(true);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        setCepError('CEP não encontrado.');
        setCustomerStreet('');
        setCustomerNumber('');
        setCustomerNeighborhood('');
        setCustomerCity('');
        setDeliveryFee(0);
        toast.error("CEP não encontrado ou inválido.");
      } else {
        const normalizedLocalidade = normalizeString(data.localidade || '');
        const targetCity = normalizeString('itajai');

        if (normalizedLocalidade !== targetCity) {
          setCepError('Aceitamos apenas CEPs de Itajaí.');
          setCustomerStreet('');
          setCustomerNumber('');
          setCustomerNeighborhood('');
          setCustomerCity('');
          setDeliveryFee(0);
          toast.error("Aceitamos apenas CEPs de Itajaí.");
        } else {
          setCustomerStreet(data.logradouro || '');
          setCustomerNeighborhood(data.bairro || '');
          setCustomerCity(data.localidade || '');
          setCepError('');
          toast.success("Endereço preenchido automaticamente!");

          // Buscar taxa de entrega do Supabase
          const { data: neighborhoodData, error: neighborhoodError } = await supabase
            .from('delivery_neighborhoods')
            .select('delivery_fee')
            .eq('name', data.bairro)
            .eq('is_active', true)
            .single();

          if (neighborhoodError && neighborhoodError.code !== 'PGRST116') {
            console.error("Erro ao buscar taxa de entrega:", neighborhoodError);
            toast.error("Erro ao buscar taxa de entrega para o bairro.");
            setDeliveryFee(0);
          } else if (neighborhoodData) {
            setDeliveryFee(neighborhoodData.delivery_fee);
            toast.info(`Taxa de entrega para ${data.bairro}: R$ ${neighborhoodData.delivery_fee.toFixed(2)}`);
          } else {
            setDeliveryFee(0);
            toast.info(`Nenhuma taxa de entrega definida para ${data.bairro}.`);
          }
        }
      }
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      setCepError('Erro ao buscar CEP. Tente novamente.');
      setCustomerStreet('');
      setCustomerNumber('');
      setCustomerNeighborhood('');
      setCustomerCity('');
      setDeliveryFee(0);
      toast.error("Erro ao buscar CEP. Tente novamente.");
    } finally {
      setIsCepLoading(false);
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomerCep(value);

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (value.replace(/\D/g, '').length === 8) {
      debounceTimeoutRef.current = setTimeout(() => {
        fetchAddressByCep(value);
      }, 500); // Debounce de 500ms
    } else {
      setCepError('CEP deve ter 8 dígitos.');
      setCustomerStreet('');
      setCustomerNumber('');
      setCustomerNeighborhood('');
      setCustomerCity('');
      setDeliveryFee(0);
    }
  };

  useEffect(() => {
    // Reset delivery fee if delivery option changes to pickup
    if (deliveryOption === 'pickup') {
      setDeliveryFee(0);
      setCustomerCep('');
      setCustomerStreet('');
      setCustomerNumber('');
      setCustomerNeighborhood('');
      setCustomerCity('');
      setCepError('');
    }
  }, [deliveryOption]);

  useEffect(() => {
    // Reset troco options if payment method is not cash
    if (paymentMethod !== 'cash') {
      setTrocoOption('no_change');
      setChangeAmount('');
    }
  }, [paymentMethod]);

  const handleSendOrder = async () => {
    if (cartItems.length === 0) {
      toast.error("Seu carrinho está vazio. Adicione itens antes de finalizar.");
      return;
    }
    if (!customerName || !customerPhone) {
      toast.error("Por favor, preencha seu nome e telefone.");
      return;
    }

    if (deliveryOption === 'delivery') {
      if (!customerCep || cepError) {
        toast.error("Por favor, preencha um CEP válido de Itajaí.");
        return;
      }
      if (!customerStreet || !customerNumber || !customerNeighborhood || !customerCity) {
        toast.error("Por favor, preencha todos os detalhes do endereço para entrega.");
        return;
      }
    }

    if (paymentMethod === 'cash' && trocoOption === 'needs_change') {
      const parsedChangeAmount = parseFloat(changeAmount.replace(',', '.'));
      if (isNaN(parsedChangeAmount) || parsedChangeAmount <= getTotalPrice() + deliveryFee) {
        toast.error("Por favor, informe um valor de troco válido e maior que o total do pedido.");
        return;
      }
    }

    setIsSubmitting(true);

    const deliveryAddress = deliveryOption === 'delivery'
      ? `CEP: ${customerCep}, Rua: ${customerStreet}, Nº ${customerNumber}, Bairro: ${customerNeighborhood}, Cidade: ${customerCity}`
      : null;

    const finalTotalPrice = getTotalPrice() + deliveryFee;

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
          total_price: finalTotalPrice, // Usar o total com taxa de entrega
          delivery_fee_applied: deliveryFee, // Salvar a taxa de entrega aplicada
          status: 'pending',
          payment_method: paymentMethod,
          change_needed_for: paymentMethod === 'cash' && trocoOption === 'needs_change' ? parseFloat(changeAmount.replace(',', '.')) : null, // Salvar o valor do troco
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
        orderDetails += `  ${deliveryAddress}\n`;
        if (deliveryFee > 0) {
          orderDetails += `  *Taxa de Entrega:* R$ ${deliveryFee.toFixed(2)}\n`;
        }
        orderDetails += `\n`;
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
      orderDetails += `\n*Total do Pedido:* R$ ${getTotalPrice().toFixed(2)}\n`;
      if (deliveryFee > 0) {
        orderDetails += `*Taxa de Entrega:* R$ ${deliveryFee.toFixed(2)}\n`;
      }
      orderDetails += `*Total a Pagar:* R$ ${finalTotalPrice.toFixed(2)}\n`;
      orderDetails += `*Forma de Pagamento:* ${paymentMethod === 'cash' ? 'Dinheiro' : paymentMethod === 'credit_card' ? 'Cartão de Crédito' : 'Cartão de Débito'}\n`;
      
      if (paymentMethod === 'cash') {
        if (trocoOption === 'no_change') {
          orderDetails += `  (Não precisa de troco)\n`;
        } else if (trocoOption === 'needs_change' && changeAmount) {
          orderDetails += `  (Precisa de troco para R$ ${parseFloat(changeAmount.replace(',', '.')).toFixed(2)})\n`;
        }
      }

      if (notes) {
        orderDetails += `*Observações:* ${notes}\n`;
      }
      orderDetails += `\n_Este pedido foi gerado pelo sistema de cardápio online._`;

      const pizzeriaWhatsappNumber = "5547988967108"; // Altere para o número de WhatsApp da pizzaria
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

  const subtotal = getTotalPrice();
  const totalWithDelivery = subtotal + deliveryFee;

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
            <div className="flex justify-between font-bold text-lg">
              <span>Subtotal:</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            {deliveryOption === 'delivery' && (
              <div className="flex justify-between text-sm text-muted-foreground mt-2">
                <span>Taxa de Entrega:</span>
                <span>R$ {deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-xl mt-2">
              <span>Total a Pagar:</span>
              <span>R$ {totalWithDelivery.toFixed(2)}</span>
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
                <div>
                  <Label htmlFor="cep">CEP</Label>
                  <Input
                    id="cep"
                    placeholder="XXXXX-XXX"
                    value={customerCep}
                    onChange={handleCepChange}
                    maxLength={9}
                    required
                    className={cepError ? 'border-red-500' : ''}
                    disabled={isCepLoading}
                  />
                  {cepError && <p className="text-red-500 text-sm mt-1">{cepError}</p>}
                </div>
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
                    readOnly // Sempre somente leitura
                    className="bg-gray-100 dark:bg-gray-800"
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

            {paymentMethod === 'cash' && (
              <div className="space-y-2 border p-3 rounded-md">
                <Label>Precisa de Troco?</Label>
                <RadioGroup
                  defaultValue="no_change"
                  value={trocoOption}
                  onValueChange={(value: 'no_change' | 'needs_change') => setTrocoOption(value)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no_change" id="no_change" />
                    <Label htmlFor="no_change">Não precisa de troco</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="needs_change" id="needs_change" />
                    <Label htmlFor="needs_change">Precisa de troco</Label>
                  </div>
                </RadioGroup>

                {trocoOption === 'needs_change' && (
                  <div className="mt-3">
                    <Label htmlFor="change-amount">Troco para quanto?</Label>
                    <Input
                      id="change-amount"
                      type="number"
                      step="0.01"
                      placeholder={`Ex: ${(totalWithDelivery + 10).toFixed(2)}`}
                      value={changeAmount}
                      onChange={(e) => setChangeAmount(e.target.value)}
                      required
                    />
                  </div>
                )}
              </div>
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
            <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={handleSendOrder} disabled={isSubmitting || isCepLoading}>
              {isSubmitting || isCepLoading ? 'Enviando...' : <><MessageSquare className="mr-2 h-5 w-5" /> Enviar Pedido via WhatsApp</>}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;