import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import { CartProvider } from "./context/CartContext.tsx"; // Importar CartProvider

createRoot(document.getElementById("root")!).render(
  <CartProvider> {/* Envolver App com CartProvider */}
    <App />
  </CartProvider>
);