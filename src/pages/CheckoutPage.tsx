"use client";

import React, { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, MapPin, Phone, User, NotebookPen, DollarSign, CreditCard, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import PageBackground from '@/components/PageBackground';
import { Separator } from "@/components/ui/separator"; // Adicionado: Importação do Separator

interface DeliveryNeighborhood {
  id: string;
  name: string;
  delivery_fee: number;
  is_active: boolean;
}

const CheckoutPage = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryOption, setDeliveryOption] = useState('delivery'); // 'delivery' ou 'pickup'
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<DeliveryNeighborhood | null>(null);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' ou 'card'
  const [changeNeededFor, setChangeNeededFor] = useState<number | null>(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [availableNeighborhoods, setAvailableNeighborhoods] = useState<DeliveryNeighborhood[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (cart.length === 0) {
      toast.info("Seu carrinho está vazio. Adicione itens antes de finalizar o pedido.");
      navigate('/');
    }
  }, [cart, navigate]);

  useEffect(() => {
    const fetchNeighborhoods = async () => {
      const { data, error } = await supabase
        .from('delivery_neighborhoods')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) {
        console.error("Erro ao carregar bairros de entrega:", error);
        toast.error("Falha ao carregar opções de entrega.");
      } else {
        setAvailableNeighborhoods(data as DeliveryNeighborhood[]);
      }
    };
    fetchNeighborhoods();
  }, []);

  useEffect(() => {
    if (deliveryOption === 'delivery' && selectedNeighborhood) {
      setDeliveryFee(selectedNeighborhood.delivery_fee);
    } else {
      setDeliveryFee(0);
    }
  }, [deliveryOption, selectedNeighborhood]);

  const handlePlaceOrder = async () => {
    setIsLoading(true);
    if (!customerName || !customerPhone) {
      toast.error("Por favor, preencha seu nome e telefone.");
      setIsLoading(false);
      return;
    }

    if (deliveryOption === 'delivery' && (!deliveryAddress || !selectedNeighborhood)) {
      toast.error("Por favor, preencha o endereço de entrega e selecione um bairro.");
      setIsLoading(false);
      return;
    }

    if (paymentMethod === 'cash' && changeNeededFor !== null && changeNeededFor < (cartTotal + deliveryFee)) {
      toast.error("O valor para troco deve ser maior ou igual ao total do pedido.");
      setIsLoading(false);
      return;
    }

    try {
      const orderData = {
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_option: deliveryOption,
        delivery_address: deliveryOption === 'delivery' ? `${deliveryAddress}, ${selectedNeighborhood?.name}` : null,
        notes: notes,
        total_price: cartTotal + deliveryFee,
        status: 'pending',
        payment_method: paymentMethod,
        delivery_fee_applied: deliveryFee,
        change_needed_for: paymentMethod === 'cash' ? changeNeededFor : null,
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItemsData = cart.map(item => ({
        order_id: order.id,
        item_id: item.id,
        name: item.name,
        selected_size: item.selected_size,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
        description: item.description,
        selected_border: item.selected_border,
        selected_flavors: item.selected_flavors,
        hasBacon: item.hasBacon, // Incluir hasBacon aqui
      }));

      const { error: orderItemsError } = await supabase
        .from('order_items')
        .insert(orderItemsData);

      if (orderItemsError) throw orderItemsError;

      toast.success("Pedido realizado com sucesso!");
      clearCart();
      navigate('/order-success', { state: { orderId: order.id } });
    } catch (error: any) {
      console.error("Erro ao finalizar pedido:", error);
      toast.error(`Falha ao finalizar pedido: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const finalTotal = cartTotal + deliveryFee;

  return (
    <PageBackground>
      <div className="container mx-auto p-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-center">Finalizar Pedido</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Detalhes do Cliente e Entrega */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Seus Dados</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="customerName">Nome Completo</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <Label htmlFor="customerPhone">Telefone</Label>
                <Input
                  id="customerPhone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(XX) XXXXX-XXXX"
                />
              </div>

              <Separator />

              <div>
                <Label className="mb-2 block">Opção de Recebimento</Label>
                <RadioGroup value={deliveryOption} onValueChange={setDeliveryOption} className="flex space-x-4">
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
                <div className="space-y-4">
                  <CardTitle className="flex items-center gap-2 text-lg"><MapPin className="h-4 w-4" /> Endereço de Entrega</CardTitle>
                  <div>
                    <Label htmlFor="deliveryAddress">Endereço</Label>
                    <Input
                      id="deliveryAddress"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Rua, Número, Complemento"
                    />
                  </div>
                  <div>
                    <Label htmlFor="neighborhood">Bairro</Label>
                    <RadioGroup
                      value={selectedNeighborhood?.id}
                      onValueChange={(value) => setSelectedNeighborhood(availableNeighborhoods.find(n => n.id === value) || null)}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      {availableNeighborhoods.map(neighborhood => (
                        <div key={neighborhood.id} className="flex items-center space-x-2 p-2 border rounded-md">
                          <RadioGroupItem value={neighborhood.id} id={`neighborhood-${neighborhood.id}`} />
                          <Label htmlFor={`neighborhood-${neighborhood.id}`} className="flex-1 cursor-pointer">
                            <span className="font-medium">{neighborhood.name}</span>
                            <span className="text-muted-foreground ml-2">(R$ {neighborhood.delivery_fee.toFixed(2)})</span>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
              )}

              <Separator />

              <div>
                <CardTitle className="flex items-center gap-2 text-lg"><NotebookPen className="h-4 w-4" /> Observações</CardTitle>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Sem cebola, ponto da carne, etc."
                />
              </div>

              <Separator />

              <div>
                <CardTitle className="flex items-center gap-2 text-lg"><DollarSign className="h-4 w-4" /> Método de Pagamento</CardTitle>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="flex space-x-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash" className="flex items-center gap-1"><Wallet className="h-4 w-4" /> Dinheiro</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center gap-1"><CreditCard className="h-4 w-4" /> Cartão</Label>
                  </div>
                </RadioGroup>

                {paymentMethod === 'cash' && (
                  <div className="mt-4">
                    <Label htmlFor="changeNeededFor">Precisa de troco para quanto?</Label>
                    <Input
                      id="changeNeededFor"
                      type="number"
                      step="0.01"
                      value={changeNeededFor === null ? '' : changeNeededFor}
                      onChange={(e) => setChangeNeededFor(parseFloat(e.target.value) || null)}
                      placeholder="Ex: 50.00"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Resumo do Pedido */}
          <Card>
            <CardHeader>
              <CardTitle>Resumo do Pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cart.map((item, index) => (
                <div key={`${item.id}-${item.selected_size}-${item.selected_flavors?.join('-')}-${item.selected_border}-${item.hasBacon}-${index}`} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name} {item.selected_size ? `(${item.selected_size})` : ''}</span>
                  <span>R$ {(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>R$ {cartTotal.toFixed(2)}</span>
              </div>
              {deliveryOption === 'delivery' && (
                <div className="flex justify-between text-sm">
                  <span>Taxa de Entrega ({selectedNeighborhood?.name || 'N/A'}):</span>
                  <span>R$ {deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span>R$ {finalTotal.toFixed(2)}</span>
              </div>
              <Button
                className="w-full mt-4"
                onClick={handlePlaceOrder}
                disabled={isLoading || cart.length === 0}
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Confirmar Pedido
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageBackground>
  );
};

export default CheckoutPage;