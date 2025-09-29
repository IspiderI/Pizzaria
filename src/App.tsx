import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CheckoutPage from "./pages/CheckoutPage";
import FinancialControlPage from "./pages/FinancialControlPage";
import AdminPage from "./pages/AdminPage"; // Importar a nova página de administração
import PasswordProtectedRoute from "./components/PasswordProtectedRoute";
import { CartProvider } from "@/context/CartContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <CartProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            {/* Proteger a rota de controle financeiro com senha */}
            <Route
              path="/financial-control"
              element={
                <PasswordProtectedRoute>
                  <FinancialControlPage />
                </PasswordProtectedRoute>
              }
            />
            {/* Proteger a rota de administração com senha */}
            <Route
              path="/admin"
              element={
                <PasswordProtectedRoute>
                  <AdminPage />
                </PasswordProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </CartProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;