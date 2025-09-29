"use client";

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import AdminImages from "./pages/AdminImages"; // Importar a nova página

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/images" element={<AdminImages />} /> {/* Nova rota */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;