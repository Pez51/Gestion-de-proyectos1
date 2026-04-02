import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ExchangeRateProvider } from "@/context/ExchangeRateContext";
import Index from "./pages/Index.tsx";
import Cotizador from "./pages/Cotizador.tsx";
import NotFound from "./pages/NotFound.tsx";
import { CotizacionForm } from "./components/cotizador/CotizacionForm.tsx";
import { CotizacionDetail } from "./components/cotizador/CotizacionDetail.tsx";
import { PageLayout } from "./components/shared/PageLayout.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ExchangeRateProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/cotizador" element={<Cotizador />} />
            <Route path="/cotizador/nueva" element={<PageLayout title="Nueva Cotización"><CotizacionForm /></PageLayout>} />
            <Route path="/cotizador/:id" element={<PageLayout title="Detalle Cotización"><CotizacionDetail /></PageLayout>} />
            <Route path="/cotizador/:id/editar" element={<PageLayout title="Editar Cotización"><CotizacionForm /></PageLayout>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ExchangeRateProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
