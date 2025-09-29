"use client";

import React, { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";

interface SidebarMenuProps {
  onNavigate: (sectionId: string) => void;
}

const SidebarMenu = ({ onNavigate }: SidebarMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigationClick = (sectionId: string) => {
    onNavigate(sectionId);
    setIsOpen(false); // Fecha o menu após a navegação
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Abrir menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[250px] sm:w-[300px] flex flex-col">
        <SheetHeader>
          <SheetTitle>Navegação</SheetTitle>
        </SheetHeader>
        <Separator className="my-4" />
        <div className="flex flex-col gap-2">
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("traditional-pizzas-section")}>
            Pizzas Tradicionais
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("special-pizzas-section")}>
            Pizzas Especiais
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("dessert-pizzas-section")}>
            Pizzas Doces
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("pastels-section")}>
            Pastéis
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("portions-section")}>
            Porções
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("add-ons-section")}>
            Adicionais
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => handleNavigationClick("drinks-section")}>
            Bebidas
          </Button>
          <Separator className="my-2" />
          <Link to="/financial-control" onClick={() => setIsOpen(false)}>
            <Button variant="ghost" className="justify-start w-full">
              Controle Financeiro
            </Button>
          </Link>
          <Link to="/admin" onClick={() => setIsOpen(false)}> {/* Novo link para a página de administração */}
            <Button variant="ghost" className="justify-start w-full">
              Administração
            </Button>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SidebarMenu;