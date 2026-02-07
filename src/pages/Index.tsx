import { WelcomeHero } from "@/components/consultation/WelcomeHero";
import { GateSelection } from "@/components/consultation/GateSelection";
import { ValueProposition } from "@/components/consultation/ValueProposition";
import { FAQ } from "@/components/consultation/FAQ";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LazySection } from "@/components/LazySection";
import { useTheme } from "next-themes";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";

const Index = () => {
  const { theme, systemTheme } = useTheme();
  const currentTheme = theme === "system" ? systemTheme : theme;
  const logo = currentTheme === "dark" ? logoDark : logoLight;

  return (
    <div className="min-h-screen bg-background">
      {/* Header with theme-aware logo */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-6 bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <img 
            src={logo} 
            alt="Dignitas" 
            className="h-16 md:h-20 w-auto"
          />
          <ThemeToggle />
        </div>
      </header>

      <main className="pt-28 md:pt-32">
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
