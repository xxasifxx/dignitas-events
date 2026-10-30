import { WelcomeHero } from "@/components/consultation/WelcomeHero";
import { GateSelection } from "@/components/consultation/GateSelection";
import { ValueProposition } from "@/components/consultation/ValueProposition";
import { FAQ } from "@/components/consultation/FAQ";
import { SiteShell } from "@/components/SiteShell";
import { LazySection } from "@/components/LazySection";

const Index = () => {
  return (
    <SiteShell>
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
    </SiteShell>
  );
};

export default Index;
