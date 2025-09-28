"use client";

import React, { useState } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import MenuItem from "@/components/MenuItem"; // Agora representa uma categoria de pizza
import DrinkItem from "@/components/DrinkItem";
import CartSheet from "@/components/CartSheet";
import SidebarMenu from "@/components/SidebarMenu";
import { Input } from "@/components/ui/input";
import PastelItem from "@/components/PastelItem";
import PortionItem from "@/components/PortionItem";
import AddOnItem from "@/components/AddOnItem";

// Define as opções de tamanho para pizzas com o número máximo de sabores
const pizzaSizes = [
  { size: "Broto", price: 38.00, maxFlavors: 1 },
  { size: "Pequena", price: 46.00, maxFlavors: 2 },
  { size: "Média", price: 58.00, maxFlavors: 3 },
  { size: "Grande", price: 78.00, maxFlavors: 3 },
  { size: "Família", price: 88.00, maxFlavors: 4 },
];

const specialPizzaSizes = [
  { size: "Broto", price: 43.00, maxFlavors: 1 },
  { size: "Pequena", price: 53.00, maxFlavors: 2 },
  { size: "Média", price: 68.00, maxFlavors: 3 },
  { size: "Grande", price: 88.00, maxFlavors: 3 },
  { size: "Família", price: 100.00, maxFlavors: 4 },
];

const dessertPizzaSizes = [
  { size: "Broto", price: 43.00, maxFlavors: 1 },
  { size: "Pequena", price: 53.00, maxFlavors: 2 },
  { size: "Média", price: 68.00, maxFlavors: 3 },
  { size: "Grande", price: 88.00, maxFlavors: 3 },
  { size: "Família", price: 100.00, maxFlavors: 4 },
];

const pizzaBorderOptions = [
  { name: "Sem Borda", price: 0.00 },
  { name: "Chocolate Preto", price: 12.00 },
  { name: "Chocolate Branco", price: 12.00 },
  { name: "Calabresa", price: 10.00 },
  { name: "Catupiry", price: 10.00 },
  { name: "Cheddar", price: 10.00 },
];

// Sabores de pizzas tradicionais
const traditionalPizzaFlavors = [
  { id: "alho-oleo", name: "Alho e Óleo", description: "Molho, Alho e Óleo, Mussarela e Orégano", image: "https://picsum.photos/seed/alho-oleo/400/300" },
  { id: "frango-catupiry", name: "Frango Catupiry", description: "Molho, Mussarela, Catupiry ou Cheddar e Orégano", image: "https://picsum.photos/seed/frango-catupiry/400/300" },
  { id: "calabresa-acebolada", name: "Calabresa Acebolada", description: "Molho, Mussarela, Calabresa, Cebola e Orégano", image: "https://picsum.photos/seed/calabresa-acebolada/400/300" },
  { id: "mussarela", name: "Mussarela", description: "Molho, Tomate e Mussarela", image: "https://picsum.photos/seed/mussarela/400/300" },
  { id: "toscana", name: "Toscana", description: "Molho, Mussarela, Calabresa Moída, Manjericão, Orégano, Azeiteonas Pretas", image: "https://picsum.photos/seed/toscana/400/300" },
  { id: "baiana", name: "Baiana", description: "Calabresa, Pimenta, Ovos, Cebola e Orégano", image: "https://picsum.photos/seed/baiana/400/300" },
  { id: "alema", name: "Alemã", description: "Mussarela, Bacon, Cebola e Salsa", image: "https://picsum.photos/seed/alema/400/300" },
  { id: "frango", name: "Frango", description: "Molho, Mussarela, Frango e Orégano", image: "https://picsum.photos/seed/frango/400/300" },
  { id: "calabresa", name: "Calabresa", description: "Molho, Mussarela, Calabresa, Catupiry ou Cheddar e Orégano", image: "https://picsum.photos/seed/calabresa/400/300" },
  { id: "margarita", name: "Margarita", description: "Molho, Mussarela, Tomate, Manjericão e Orégano", image: "https://picsum.photos/seed/margarita/400/300" },
  { id: "brocolis", name: "Brócolis", description: "Molho, Mussarela, Brócolis, Catupiry e Orégano", image: "https://picsum.photos/seed/brocolis/400/300" },
  { id: "portuguesa", name: "Portuguesa", description: "Molho, Mussarela, Presunto, Cebola, Ovo e Pimentão", image: "https://picsum.photos/seed/portuguesa/400/300" },
  { id: "caipira", name: "Caipira", description: "Frango, Milho, Bacon e Mussarela", image: "https://picsum.photos/seed/caipira/400/300" },
  { id: "lombo-defumado-catupiry", name: "Lombo Defumado com Catupiry", description: "Mussarela, Lombo Defumado, Catupiry e Orégano", image: "https://picsum.photos/seed/lombo-defumado-catupiry/400/300" },
  { id: "tomate-seco", name: "Tomate Seco", description: "Mussarela, Tomate Seco e Orégano", image: "https://picsum.photos/seed/tomate-seco/400/300" },
  { id: "amor-perfeito", name: "Amor Perfeito", description: "Frango, Presunto, Milho e Tomate", image: "https://picsum.photos/seed/amor-perfeito/400/300" },
  { id: "nova-moda", name: "Nova Moda", description: "Mussarela, Lombo, Bacon e Cheddar", image: "https://picsum.photos/seed/nova-moda/400/300" },
  { id: "canadense", name: "Canadense", description: "Mussarela, Lombo e Champignon", image: "https://picsum.photos/seed/canadense/400/300" },
  { id: "palmito", name: "Palmito", description: "Mussarela, Palmito e Orégano", image: "https://picsum.photos/seed/palmito/400/300" },
  { id: "londres", name: "Londres", description: "Mussarela, Peito de Peru, Tomate Creme de Leite e Orégano", image: "https://picsum.photos/seed/londres/400/300" },
  { id: "minas", name: "Minas", description: "Mussarela, Bacon, Alho, Pimentão e Tomate", image: "https://picsum.photos/seed/minas/400/300" },
  { id: "moda-chefe", name: "A Moda do Chefe", description: "Frango, Bacon, Alcaparras, cebola e Mussarela", image: "https://picsum.photos/seed/moda-chefe/400/300" },
  { id: "francesa", name: "Francesa", description: "Mussarela, Peito de Peru, Brócolis e Catupiry", image: "https://picsum.photos/seed/francesa/400/300" },
  { id: "baiana-forte", name: "Baiana Forte", description: "Mussarela, Calabresa, Ovo, Molho de Pimenta e Pimenta Calabresa", image: "https://picsum.photos/seed/baiana-forte/400/300" },
  { id: "primavera", name: "Primavera", description: "Mussarela, Palmito, Milho Verde, Azeiteonas, Ervilha e Orégano", image: "https://picsum.photos/seed/primavera/400/300" },
  { id: "havaiana", name: "Havaiana", description: "Mussarela, Lombo, Abacaxi e Orégano", image: "https://picsum.photos/seed/havaiana/400/300" },
  { id: "firenze", name: "Firenze", description: "Mussarela, Alho, Palmito e Peito de Peru", image: "https://picsum.photos/seed/firenze/400/300" },
  { id: "grecia", name: "Grécia", description: "Mussarela, Bacon, Ovo, Parmesão e Orégano", image: "https://picsum.photos/seed/grecia/400/300" },
  { id: "romanesca", name: "Romanesca", description: "Mussarela, Presunto, Palmito, Ervilha Creme de Leite e Orégano", image: "https://picsum.photos/seed/romanesca/400/300" },
];

// Sabores de pizzas especiais
const specialPizzaFlavors = [
  { id: "strogonoff-carne", name: "Strogonoff de Carne", description: "Molho, Strogonoff de Carne, Champignon e Batata Palha", image: "https://picsum.photos/seed/strogonoff-carne/400/300" },
  { id: "peperoni", name: "Peperoni", description: "Mussarela, Peperoni e Orégano", image: "https://picsum.photos/seed/peperoni/400/300" },
  { id: "blumenau", name: "Blumenau", description: "Mussarela e Linguiça Blumenau", image: "https://picsum.photos/seed/blumenau/400/300" },
  { id: "coracao-alho-oleo", name: "Coração com Alho e Óleo", description: "Mussarela, Coração, Alho e Óleo e Orégano", image: "https://picsum.photos/seed/coracao-alho-oleo/400/300" },
  { id: "coracao-cebola", name: "Coração com Cebola", description: "Mussarela, Coração, Cebola e Orégano", image: "https://picsum.photos/seed/coracao-cebola/400/300" },
  { id: "gaucha", name: "Gaúcha", description: "Mussarela, Filé, Molho, Cebola, Molho barbecue e Orégano", image: "https://picsum.photos/seed/gaucha/400/300" },
  { id: "camarao", name: "Camarão", description: "Molho, Mussarela, Camarão, catupiry e orégano", image: "https://picsum.photos/seed/camarao/400/300" },
  { id: "alho-poro", name: "Alho poró", description: "Molho, Mussarela, Tomate, Parmesão, Provolone, Alho Pró e Orégano", image: "https://picsum.photos/seed/alho-poro/400/300" },
  { id: "strogonoff-frango", name: "Strogonoff de Frango", description: "Molho, Strogonoff de Frango, Champignon e Batata Palha", image: "https://picsum.photos/seed/strogonoff-frango/400/300" },
  { id: "atum", name: "Atum", description: "Mussarela, Atum e Orégano", image: "https://picsum.photos/seed/atum/400/300" },
  { id: "4-queijos-bacon", name: "4 Queijos com Bacon", description: "Molho, Mussarela, Parmesão, Provolone, Catupiry, Bacon e Orégano", image: "https://picsum.photos/seed/4-queijos-bacon/400/300" },
  { id: "4-queijos", name: "4 Queijos", description: "Molho, Mussarela, Parmesão, Provolone, Catupiry e Orégano", image: "https://picsum.photos/seed/4-queijos/400/300" },
  { id: "5-queijos", name: "5 Queijos", description: "Molho, Mussarela, Parmesão, Provolone, Gorgonzola, Catupiry e Orégano", image: "https://picsum.photos/seed/5-queijos/400/300" },
  { id: "6-queijos", name: "6 Queijos", description: "Molho, Mussarela, Parmesão, Provolone, Catupiry, Cheddar, Gorgonzola e Orégano", image: "https://picsum.photos/seed/6-queijos/400/300" },
  { id: "gorgonzola", name: "Gorgonzola", description: "Molho, Mussarela, Lombo, Catupiry, Cebola, Bacon, Gorgonzola e Orégano", image: "https://picsum.photos/seed/gorgonzola/400/300" },
  { id: "7-queijos", name: "7 Queijos", description: "Molho, 4 queijos provolone cheddar e cream cheese, Catupiry, orégano", image: "https://picsum.photos/seed/7-queijos/400/300" },
  { id: "file-cheddar", name: "Filé com cheddar", description: "Molho, Filé, mussarela, orégano e cheddar", image: "https://picsum.photos/seed/file-cheddar/400/300" },
  { id: "file-4-queijos", name: "Filé 4 queijos", description: "Molho, Filé 4 queijos, orégano", image: "https://picsum.photos/seed/file-4-queijos/400/300" },
  { id: "gauchesa", name: "Gauchesça", description: "Molho, mussarela, calabresa, frango, suíno, Filé, pimentão, orégano e batata frita", image: "https://picsum.photos/seed/gauchesa/400/300" },
  { id: "troiana", name: "Troiana", description: "Molho, mussarela, cebola, parmesão, Bacon, cream cheese, tomate cereja, orégano", image: "https://picsum.photos/seed/troiana/400/300" },
  { id: "camarao-alho-oleo", name: "Camarão alho e óleo", description: "Molho, mussarela, alho e óleo, camarão", image: "https://picsum.photos/seed/camarao-alho-oleo/400/300" },
  { id: "tomate-seco-special", name: "Tomate seco", description: "Molho mussarela, tomate seco, Champion, Orégano", image: "https://picsum.photos/seed/tomate-seco-special/400/300" },
  { id: "tomate-seco-rucula", name: "Tomate seco com rúcula", description: "Molho ,mussarela, tomate seco ,rúcula,", image: "https://picsum.photos/seed/tomate-seco-rucula/400/300" },
  { id: "atum-acebolado", name: "Atum acebolado", description: "Molho, mussarela, atum, cebola e orégano", image: "https://picsum.photos/seed/atum-acebolado/400/300" },
  { id: "mexicana", name: "Mexicana", description: "Molho , carne moída, pimenta calabresa, chedaar e doritos", image: "https://picsum.photos/seed/mexicana/400/300" },
  { id: "entrevero", name: "Entrevero", description: "Molho, mussarela, calabresa, frango, suíno, Filé, pimentão, e orégano", image: "https://picsum.photos/seed/entrevero/400/300" },
  { id: "frango-especial", name: "Frango Especial", description: "Molho, mussarela, frango, catupiry, bacon, milho, alho e creme de leite", image: "https://picsum.photos/seed/frango-especial/400/300" },
  { id: "strogonoff-vegano", name: "Strogonoff vegano", description: "Molho, mussarela. Strogonoff com brócolis, milho, palmito, champignon, orégano e batata palha", image: "https://picsum.photos/seed/strogonoff-vegano/400/300" },
  { id: "borda-paozinho", name: "Borda Pãozinho", description: "Borda recheada com calabresa, ralada, presunto, mussarela, frango Catupiry. Acréscimo de R$ 25,00", image: "https://picsum.photos/seed/borda-paozinho/400/300" },
  { id: "a-super-pesto", name: "A SUPER Queijo ao molho pesto", description: "Queijo ao molho pesto. Consultar Valores", image: "https://picsum.photos/seed/a-super-pesto/400/300" },
];

// Sabores de pizzas doces
const dessertPizzaFlavors = [
  { id: "confete", name: "Confete", description: "Mussarela, Creme de Leite Chocolate Preto e Confete", image: "https://picsum.photos/seed/confete/400/300" },
  { id: "2-amores", name: "2 Amores", description: "Mussarela, Creme de Leite e Chocolate Branco ou Preto", image: "https://picsum.photos/seed/2-amores/400/300" },
  { id: "charge", name: "Charge", description: "Chocolate Preto e Amendoim", image: "https://picsum.photos/seed/charge/400/300" },
  { id: "banana-especial", name: "Banana especial", description: "Creme de leite, banana, leite condensado e chocolate (preto ou branco)", image: "https://picsum.photos/seed/banana-especial/400/300" },
  { id: "sensacao", name: "Sensação", description: "Mussarela, Creme de Leite, Chocolate Branco ou Preto e Morango", image: "https://picsum.photos/seed/sensacao/400/300" },
  { id: "romeu-julieta-doce", name: "Romeu e Julieta", description: "Mussarela, Goiabada", image: "https://picsum.photos/seed/romeu-julieta-doce/400/300" },
  { id: "sonho-de-valsa", name: "Sonho de Valsa", description: "Creme de leite, mussarela chocolate preto e bombom Sonho de Valsa", image: "https://picsum.photos/seed/sonho-de-valsa/400/300" },
  { id: "banana-canela-doce", name: "Banana com Canela", description: "Mussarela, Creme de Leite Chocolate, Banana e Canela", image: "https://picsum.photos/seed/banana-canela-doce/400/300" },
  { id: "prestigio", name: "Prestígio", description: "Chocolate Preto, Coco Ralado e Leite Condensado", image: "https://picsum.photos/seed/prestigio/400/300" },
  { id: "nutela", name: "Nutela", description: "Creme de leite, creme de avelã e morangos", image: "https://picsum.photos/seed/nutela/400/300" },
  { id: "ovo-maltine", name: "Ovo maltine", description: "Chocolate, ovo maltine", image: "https://picsum.photos/seed/ovo-maltine/400/300" },
  { id: "floresta-negra", name: "Floresta negra", description: "Chocolate preto, Leite condensado e cerejas", image: "https://picsum.photos/seed/floresta-negra/400/300" },
];

const drinkMenu = [
  {
    id: "d1",
    name: "Coca cola 2L",
    price: 15.00,
    image: "https://picsum.photos/seed/cocacola2l/200/200",
  },
  {
    id: "d2",
    name: "Guaraná 2L",
    price: 12.00,
    image: "https://picsum.photos/seed/guarana2l/200/200",
  },
  {
    id: "d3",
    name: "Coca 600ml",
    price: 8.50,
    image: "https://picsum.photos/seed/coca600ml/200/200",
  },
  {
    id: "d4",
    name: "Água 500ml c/s Gás",
    price: 4.00,
    image: "https://picsum.photos/seed/agua500ml/200/200",
  },
];

const pastelsMenu = [
  {
    id: "pa1",
    name: "Pastel Tradicional Pequeno",
    description: "15 cm. Sabores tradicionais.",
    price: 18.00,
    image: "https://picsum.photos/seed/pastel-trad-p/200/200",
  },
  {
    id: "pa2",
    name: "Pastel Tradicional Médio",
    description: "23 cm. Sabores tradicionais.",
    price: 22.00,
    image: "https://picsum.photos/seed/pastel-trad-m/200/200",
  },
  {
    id: "pa3",
    name: "Pastel Tradicional Grande",
    description: "28 cm. Sabores tradicionais.",
    price: 25.00,
    image: "https://picsum.photos/seed/pastel-trad-g/200/200",
  },
  {
    id: "pa4",
    name: "Pastel Especial Pequeno",
    description: "15 cm. Sabores especiais. Acréscimo de R$ 8,00.",
    price: 18.00 + 8.00,
    image: "https://picsum.photos/seed/pastel-esp-p/200/200",
  },
  {
    id: "pa5",
    name: "Pastel Especial Médio",
    description: "23 cm. Sabores especiais. Acréscimo de R$ 8,00.",
    price: 22.00 + 8.00,
    image: "https://picsum.photos/seed/pastel-esp-m/200/200",
  },
  {
    id: "pa6",
    name: "Pastel Especial Grande",
    description: "28 cm. Sabores especiais. Acréscimo de R$ 8,00.",
    price: 25.00 + 8.00,
    image: "https://picsum.photos/seed/pastel-esp-g/200/200",
  },
];

const portionsMenu = [
  {
    id: "po1",
    name: "Batata Pequena 200 gramas",
    description: "Acompanha queijo e Bacon.",
    price: 14.50,
    image: "https://picsum.photos/seed/batata-p/200/200",
  },
  {
    id: "po2",
    name: "Batata Média 400 gramas",
    description: "Acompanha queijo e Bacon.",
    price: 26.50,
    image: "https://picsum.photos/seed/batata-m/200/200",
  },
  {
    id: "po3",
    name: "Batata Grande 500 gramas",
    description: "Acompanha queijo e Bacon.",
    price: 35.00,
    image: "https://picsum.photos/seed/batata-g/200/200",
  },
];

const addOnsMenu = [
  { id: "ad1", name: "Catupiry", price: 12.00, image: "https://picsum.photos/seed/catupiry/100/100" },
  { id: "ad2", name: "Cheddar", price: 12.00, image: "https://picsum.photos/seed/cheddar/100/100" },
  { id: "ad3", name: "Goiabada", price: 12.00, image: "https://picsum.photos/seed/goiabada/100/100" },
  { id: "ad4", name: "Doce de leite", price: 12.00, image: "https://picsum.photos/seed/doce-leite/100/100" },
  { id: "ad5", name: "Cream cheese", price: 15.00, image: "https://picsum.photos/seed/cream-cheese/100/100" },
  { id: "ad6", name: "Mussarela", price: 15.00, image: "https://picsum.photos/seed/mussarela-add/100/100" },
  { id: "ad7", name: "Chocolate branco", price: 15.00, image: "https://picsum.photos/seed/choc-branco/100/100" },
  { id: "ad8", name: "Chocolate preto", price: 15.00, image: "https://picsum.photos/seed/choc-preto/100/100" },
];

const Index = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtra os sabores de pizza
  const filterFlavors = (flavors: typeof traditionalPizzaFlavors) =>
    flavors.filter(flavor =>
      flavor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (flavor.description && flavor.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const filteredTraditionalPizzaFlavors = filterFlavors(traditionalPizzaFlavors);
  const filteredSpecialPizzaFlavors = filterFlavors(specialPizzaFlavors);
  const filteredDessertPizzaFlavors = filterFlavors(dessertPizzaFlavors);

  // Filtra outros itens do menu
  const filteredDrinks = drinkMenu.filter(drink =>
    drink.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredPastels = pastelsMenu.filter(pastel =>
    pastel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pastel.description && pastel.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const filteredPortions = portionsMenu.filter(portion =>
    portion.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (portion.description && portion.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const filteredAddOns = addOnsMenu.filter(addOn =>
    addOn.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Verifica se há algum item filtrado para exibir a mensagem "Nenhum item encontrado"
  const anyPizzaFlavorFiltered = filteredTraditionalPizzaFlavors.length > 0 || filteredSpecialPizzaFlavors.length > 0 || filteredDessertPizzaFlavors.length > 0;
  const anyOtherItemFiltered = filteredDrinks.length > 0 || filteredPastels.length > 0 || filteredPortions.length > 0 || filteredAddOns.length > 0;
  const allItemsFiltered = anyPizzaFlavorFiltered || anyOtherItemFiltered;


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <SidebarMenu onNavigate={handleNavigate} />
            <h1 className="text-2xl font-bold text-primary">Pizzaria Vô Maria</h1>
          </div>
          <div className="flex items-center gap-4">
            <Input
              type="text"
              placeholder="Buscar no cardápio..."
              className="max-w-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <CartSheet />
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 py-8">
        <h2 className="text-4xl font-extrabold text-center mb-10 text-foreground">Nosso Cardápio Delicioso</h2>

        {/* Seção de Pizzas Tradicionais */}
        {(searchTerm === '' || filteredTraditionalPizzaFlavors.length > 0) && (
          <section id="traditional-pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Tradicionais</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <MenuItem
                pizzaCategoryName="Pizzas Tradicionais"
                availableFlavors={traditionalPizzaFlavors} // Passa todos os sabores tradicionais
                sizes={pizzaSizes}
                borderOptions={pizzaBorderOptions}
                image="https://picsum.photos/seed/pizza-tradicional/400/300"
              />
            </div>
          </section>
        )}

        {/* Seção de Pizzas Especiais */}
        {(searchTerm === '' || filteredSpecialPizzaFlavors.length > 0) && (
          <section id="special-pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Especiais</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <MenuItem
                pizzaCategoryName="Pizzas Especiais"
                availableFlavors={specialPizzaFlavors} // Passa todos os sabores especiais
                sizes={specialPizzaSizes}
                borderOptions={pizzaBorderOptions}
                image="https://picsum.photos/seed/pizza-especial/400/300"
              />
            </div>
          </section>
        )}

        {/* Seção de Pizzas Doces */}
        {(searchTerm === '' || filteredDessertPizzaFlavors.length > 0) && (
          <section id="dessert-pizzas-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pizzas Doces</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <MenuItem
                pizzaCategoryName="Pizzas Doces"
                availableFlavors={dessertPizzaFlavors} // Passa todos os sabores doces
                sizes={dessertPizzaSizes}
                borderOptions={pizzaBorderOptions}
                image="https://picsum.photos/seed/pizza-doce/400/300"
              />
            </div>
          </section>
        )}

        {/* Outros itens do menu (Pastéis, Porções, Adicionais, Bebidas) */}
        {filteredPastels.length > 0 && (
          <section id="pastels-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Pastéis</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPastels.map((pastel) => (
                <PastelItem
                  key={pastel.id}
                  id={pastel.id}
                  name={pastel.name}
                  description={pastel.description}
                  price={pastel.price}
                  image={pastel.image}
                />
              ))}
            </div>
          </section>
        )}

        {filteredPortions.length > 0 && (
          <section id="portions-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Porções</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPortions.map((portion) => (
                <PortionItem
                  key={portion.id}
                  id={portion.id}
                  name={portion.name}
                  description={portion.description}
                  price={portion.price}
                  image={portion.image}
                />
              ))}
            </div>
          </section>
        )}

        {filteredAddOns.length > 0 && (
          <section id="add-ons-section" className="mb-12">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Adicionais</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAddOns.map((addOn) => (
                <AddOnItem
                  key={addOn.id}
                  id={addOn.id}
                  name={addOn.name}
                  price={addOn.price}
                  image={addOn.image}
                />
              ))}
            </div>
          </section>
        )}

        {filteredDrinks.length > 0 && (
          <section id="drinks-section">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">Bebidas</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDrinks.map((drink) => (
                <DrinkItem
                  key={drink.id}
                  id={drink.id}
                  name={drink.name}
                  price={drink.price}
                  image={drink.image}
                />
              ))}
            </div>
          </section>
        )}

        {!allItemsFiltered && (
          <p className="text-center text-muted-foreground text-lg mt-10">Nenhum item encontrado para "{searchTerm}".</p>
        )}
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;