"use client";

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminPage = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
        </Button>
        <h1 className="text-3xl font-bold">Administração do Cardápio</h1>
        <div className="w-16"></div> {/* Espaçador para alinhar o título */}
      </div>

      <Tabs defaultValue="pizza-flavors" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pizza-flavors">Gerenciar Sabores de Pizza</TabsTrigger>
          <TabsTrigger value="other-items">Gerenciar Outros Itens</TabsTrigger>
        </TabsList>

        <TabsContent value="pizza-flavors" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Sabores de Pizza</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Aqui você poderá adicionar, editar e remover sabores de pizza.
                (Funcionalidade a ser implementada)
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="other-items" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Outros Itens do Cardápio</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Aqui você poderá adicionar, editar e remover bebidas, pastéis, porções e adicionais.
                (Funcionalidade a ser implementada)
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPage;