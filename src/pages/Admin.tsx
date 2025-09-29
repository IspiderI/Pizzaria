"use client";

import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Image as ImageIcon, UtensilsCrossed } from 'lucide-react';

const Admin = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-center">Painel de Administração</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" /> Gerenciar Imagens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Adicione, edite ou exclua as imagens das categorias do menu principal.</p>
            <Button asChild>
              <Link to="/admin/images">Ir para Gerenciamento de Imagens</Link>
            </Button>
          </CardContent>
        </Card>
        {/* Você pode adicionar mais cards para outras funcionalidades de administração aqui */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5" /> Gerenciar Cardápio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Gerencie os itens do cardápio, como pizzas, bebidas e adicionais.</p>
            <Button variant="outline" disabled>
              Em breve
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;