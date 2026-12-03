
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import React from "react";  // Add React import which is needed for JSX

// Pages
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Properties from "./pages/Properties";
import Finance from "./pages/Finance";
import AddRequest from "./pages/AddRequest";
import Receipt from "./pages/Receipt";
import Receipts from "./pages/Receipts";
import MakeFlyers from "./pages/MakeFlyers";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  // Create a new QueryClient instance
  const queryClient = new QueryClient();
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/properties" element={
                <ProtectedRoute>
                  <Properties />
                </ProtectedRoute>
              } />
              <Route path="/finance" element={
                <ProtectedRoute>
                  <Finance />
                </ProtectedRoute>
              } />
              <Route path="/add-request" element={
                <ProtectedRoute>
                  <AddRequest />
                </ProtectedRoute>
              } />
              <Route path="/receipts" element={
                <ProtectedRoute>
                  <Receipts />
                </ProtectedRoute>
              } />
              <Route path="/receipt" element={
                <ProtectedRoute>
                  <Receipt />
                </ProtectedRoute>
              } />
              <Route path="/receipt/:id" element={
                <ProtectedRoute>
                  <Receipt />
                </ProtectedRoute>
              } />
              <Route path="/make-flyers" element={
                <ProtectedRoute>
                  <MakeFlyers />
                </ProtectedRoute>
              } />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
