import PublicationPage from "./PublicationPage";
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnimationProvider } from "@/contexts/AnimationContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PageLoader } from "@/components/PageLoader";
import { LaunchGate } from "@/components/LaunchGate";
import NotFound from "./pages/NotFound";
import { resolveHost } from "@/lib/planner/hosts";

// Lazy load consultation pages for code splitting
const MarketHome = lazy(() => import("./pages/MarketHome"));
const Explore = lazy(() => import("./pages/Explore"));
const MarketPlan = lazy(() => import("./pages/MarketPlan"));
const MarketAssist = lazy(() => import("./pages/MarketAssist"));
const EventChecklist = lazy(() => import("./pages/EventChecklist"));
const HeritageConsultation = lazy(() => import("./pages/consultation/HeritageConsultation"));
const ProfessionalConsultation = lazy(() => import("./pages/consultation/ProfessionalConsultation"));
const CreativeConsultation = lazy(() => import("./pages/consultation/CreativeConsultation"));
const ExperientialConsultation = lazy(() => import("./pages/consultation/ExperientialConsultation"));
const ProviderRoute = lazy(() => import("./pages/ProviderRoute"));
const ThankYou = lazy(() => import("./pages/consultation/ThankYou"));

const queryClient = new QueryClient();
const host = resolveHost(window.location.hostname);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <LaunchGate>
    <QueryClientProvider client={queryClient}>
      <AnimationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {import.meta.env.VITE_PUBLICATION === "1" && <Route path="/generated/*" element={<PublicationPage />} />}
                <Route path="/" element={host.kind === "provider" ? <ProviderRoute slug={host.slug} /> : <MarketHome />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/assist" element={<MarketAssist />} />
                <Route path="/checklist" element={<EventChecklist />} />
                <Route path="/participate" element={<MarketAssist participation />} />
                <Route path="/consultation/heritage" element={<HeritageConsultation />} />
                <Route path="/consultation/professional" element={<ProfessionalConsultation />} />
                <Route path="/consultation/creative" element={<CreativeConsultation />} />
                <Route path="/consultation/experiential" element={<ExperientialConsultation />} />
                <Route path="/consultation/thank-you" element={<ThankYou />} />
                <Route path="/plan" element={<MarketPlan />} />
                <Route path="/venues/:slug" element={<ProviderRoute kind="venue" />} />
                <Route path="/decor/:slug" element={<ProviderRoute kind="decor" />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </AnimationProvider>
    </QueryClientProvider>
    </LaunchGate>
  </ThemeProvider>
);

export default App;
