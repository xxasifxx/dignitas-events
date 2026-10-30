import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import logo from "@/assets/logo-mark.png";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-start justify-between pt-4">
        <a href="/" className="block ml-[3%] w-24 md:w-32">
          <img src={logo} alt="Dignitas" className="block h-auto w-full" />
        </a>
        <div className="mr-[3%] mt-2">
          <ThemeToggle />
        </div>
      </div>
      {children}
    </div>
  );
}

export function SimulatedBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-simulated/40 bg-simulated/10 px-2 py-0.5 text-xs font-medium text-simulated">
      Simulated data
    </span>
  );
}
