import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import HeritageConsultation from "./pages/consultation/HeritageConsultation";
import ProfessionalConsultation from "./pages/consultation/ProfessionalConsultation";
import CreativeConsultation from "./pages/consultation/CreativeConsultation";
import ExperientialConsultation from "./pages/consultation/ExperientialConsultation";
import ThankYou from "./pages/consultation/ThankYou";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/consultation/heritage" element={<HeritageConsultation />} />
          <Route path="/consultation/professional" element={<ProfessionalConsultation />} />
          <Route path="/consultation/creative" element={<CreativeConsultation />} />
          <Route path="/consultation/experiential" element={<ExperientialConsultation />} />
          <Route path="/consultation/thank-you" element={<ThankYou />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
