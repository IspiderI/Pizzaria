"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CompanyInfo {
  id: string;
  logo_url?: string;
  company_name: string;
  slogan_text?: string; // Novo campo
  company_address?: string;
  company_phone?: string;
  obs_text?: string;
}

const formSchema = z.object({
  logo_url: z.string().url({ message: "A URL do logo deve ser válida." }).optional().or(z.literal('')),
  company_name: z.string().min(1, { message: "O nome da empresa é obrigatório." }),
  slogan_text: z.string().max(100, { message: "O slogan deve ter no máximo 100 caracteres." }).optional().or(z.literal('')), // Novo campo
  company_address: z.string().optional(),
  company_phone: z.string().optional(),
  obs_text: z.string().max(300, { message: "A observação deve ter no máximo 300 caracteres." }).optional().or(z.literal('')),
});

type CompanyInfoFormValues = z.infer<typeof formSchema>;

const CompanyInfoManager = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CompanyInfoFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      logo_url: '',
      company_name: '',
      slogan_text: '', // Default para o novo campo
      company_address: '',
      company_phone: '',
      obs_text: '',
    },
  });

  const fetchCompanyInfo = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('company_info')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found, which is fine for initial setup
      console.error("Erro ao buscar informações da empresa:", error);
      toast.error("Falha ao carregar informações da empresa.");
    } else if (data) {
      setCompanyInfo(data as CompanyInfo);
      form.reset(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchCompanyInfo();
  }, []);

  const onSubmit = async (values: CompanyInfoFormValues) => {
    setIsSubmitting(true);
    try {
      if (companyInfo) {
        // Update existing info
        const { error } = await supabase
          .from('company_info')
          .update(values)
          .eq('id', companyInfo.id);

        if (error) throw error;
        toast.success("Informações da empresa atualizadas com sucesso!");
      } else {
        // Insert new info
        const { data, error } = await supabase
          .from('company_info')
          .insert(values)
          .select()
          .single();

        if (error) throw error;
        setCompanyInfo(data as CompanyInfo);
        toast.success("Informações da empresa salvas com sucesso!");
      }
      fetchCompanyInfo(); // Re-fetch to ensure latest data and reset form state
    } catch (error: any) {
      console.error("Erro ao salvar informações da empresa:", error);
      toast.error(`Falha ao salvar informações: ${error.message || 'Tente novamente.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Gerenciar Informações da Empresa</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-20 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="logo_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL do Logo (Opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://exemplo.com/logo.png" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da Empresa</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome da Pizzaria" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Novo campo: Slogan da Empresa */}
              <FormField
                control={form.control}
                name="slogan_text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slogan da Empresa (Opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="O melhor sabor da cidade!" maxLength={100} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company_address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Endereço da Empresa (Opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Rua Exemplo, 123 - Bairro, Cidade" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company_phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone da Empresa (Opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="(XX) XXXXX-XXXX" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="obs_text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações (Máx. 300 caracteres)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Adicione uma frase ou observação importante aqui."
                        maxLength={300}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Informações
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
};

export default CompanyInfoManager;