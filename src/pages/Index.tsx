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
      {/* Logo and toggle at top - not fixed */}
      <div className="flex items-start justify-between pt-4">
        <a href="/" className="block ml-[3%] h-28 md:h-36 w-28 md:w-36 overflow-hidden">
          <img 
            src={logo} 
            alt="Dignitas" 
            className="h-[600%] w-[600%] max-w-none -translate-x-[42%] -translate-y-[38%]"
          />
        </a>
        <div className="mr-[3%] mt-2">
          <ThemeToggle />
        </div>
      </div>

      <main>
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
