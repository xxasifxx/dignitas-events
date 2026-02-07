import { WelcomeHero } from "@/components/consultation/WelcomeHero";
import { GateSelection } from "@/components/consultation/GateSelection";
import { ValueProposition } from "@/components/consultation/ValueProposition";
import { FAQ } from "@/components/consultation/FAQ";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LazySection } from "@/components/LazySection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Optional: Minimal header/logo could go here */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="font-serif text-2xl font-medium text-foreground">
            Dignitas
          </h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="pt-20">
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
