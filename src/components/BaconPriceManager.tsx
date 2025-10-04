"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface BaconPriceSetting {
  id: string;
  price: number;
  updated_at: string;
}

const formSchema = z.object({
  price: z.preprocess(
    (val) => parseFloat(String(val)),
    z.number().min(0, { message: "O preço do bacon deve ser um número positivo ou zero." })
  ),
});

type BaconPriceFormValues = z.infer<typeof formSchema>;

const BACON_SETTING_ID = '00000000-0000-0000-0000-000000000001'; // ID fixo usado na criação da tabela

const BaconPriceManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<BaconPriceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      price: 0.00,
    },
  });

  const fetchBaconPrice = async () => {
    setIsLoading(true);
    console.log("BaconPriceManager: Buscando preço do bacon...");
    const { data, error } = await supabase
      .from('bacon_price_setting')
      .select('price')
      .eq('id', BACON_SETTING_ID)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 significa que nenhuma linha foi encontrada
      console.error("BaconPriceManager: Erro ao buscar preço do bacon:", error);
      toast.error("Falha ao carregar preço do bacon.");
      form.reset({ price: 2.00 }); // Fallback para valor padrão
    } else if (data) {
      form.reset({ price: data.price });
      console.log("BaconPriceManager: Preço do bacon carregado:", data.price);
    } else {
      // Nenhuma linha encontrada, insere o valor padrão
      console.log("BaconPriceManager: Nenhum registro de preço do bacon encontrado, inserindo valor padrão.");
      const { data: insertedData, error: insertError } = await supabase
        .from('bacon_price_setting')
        .insert({ id: BACON_SETTING_ID, price: 2.00 })
        .select('price') // Seleciona o preço para atualizar o formulário
        .single();

      if (insertError) {
        console.error("BaconPriceManager: Erro ao inserir preço padrão do bacon:", insertError);
        toast.error("Falha ao configurar preço padrão do bacon.");
        form.reset({ price: 2.00 }); // Fallback para valor padrão
      } else if (insertedData) {
        form.reset({ price: insertedData.price });
        console.log("BaconPriceManager: Preço padrão do bacon inserido:", insertedData.price);
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchBaconPrice();
  }, []);

  const onSubmit = async (values: BaconPriceFormValues) => {
    setIsSubmitting(true);
    try {
      console.log("BaconPriceManager: Tentando salvar preço do bacon:", values.price);
      const { error } = await supabase
        .from('bacon_price_setting')
        .update({ price: values.price })
        .eq('id', BACON_SETTING_ID);

      if (error) {
        console.error("BaconPriceManager: Erro detalhado ao salvar preço do bacon:", error);
        throw new Error(error.message);
      }
      toast.success("Preço do bacon atualizado com sucesso!");
      console.log("BaconPriceManager: Preço do bacon salvo com sucesso!");
      // Não é necessário refetch aqui, o valor já está no formulário e o toast confirma o sucesso.
    } catch (error: any) {
      console.error("BaconPriceManager: Erro ao salvar preço do bacon:", error);
      toast.error(`Falha ao salvar preço do bacon: ${error.message || 'Tente novamente.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Gerenciar Preço do Bacon Adicional</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço Adicional do Bacon (R$)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Preço
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
};

export default BaconPriceManager;