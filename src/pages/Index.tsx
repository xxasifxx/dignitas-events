import { WelcomeHero } from "@/components/consultation/WelcomeHero";
import { GateSelection } from "@/components/consultation/GateSelection";
import { ValueProposition } from "@/components/consultation/ValueProposition";
import { FAQ } from "@/components/consultation/FAQ";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LazySection } from "@/components/LazySection";
import logo from "@/assets/logo.png";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Floating nav - logo on left edge, toggle on right */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <div className="flex items-start justify-between">
          <a href="/" className="block ml-[3%] mt-6">
            <img 
              src={logo} 
              alt="Dignitas" 
              className="h-64 md:h-80 w-auto"
            />
          </a>
          <div className="mr-[3%] mt-6">
            <ThemeToggle />
          </div>
        </div>
      </div>

      <main className="pt-72 md:pt-96">
        <WelcomeHero />
        <GateSelection />
        <LazySection fallbackHeight="400px">
          <ValueProposition />
        </LazySection>
        <LazySection fallbackHeight="500px">
          <FAQ />
        </LazySection>
      </main>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Dignitas Events. The guaranteed absence of friction.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
