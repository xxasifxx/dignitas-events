import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useMarketLanguage } from "@/components/market/MarketShell";
import logo from "@/assets/logo-mark.png";

interface Props {
  children: ReactNode;
  /** Trail below the logo, e.g. ["Venues", "Lahore"]. */
  breadcrumb?: string[];
  /** Plan-state chip shown on every planning surface. */
  planChip?: ReactNode;
  homeHref?: string;
}

export function SiteShell({ children, breadcrumb, planChip, homeHref = "/" }: Props) {
  const { t, href } = useMarketLanguage();
  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-start justify-between pt-4">
        <a href={homeHref} className="block ml-[3%] w-24 md:w-32">
          <img src={logo} alt="Dignitas" className="block h-auto w-full" />
        </a>
        <div className="mr-[3%] mt-2">
          <ThemeToggle />
        </div>
      </div>
      <nav aria-label="Main navigation" className="mx-[3%] mt-3 flex flex-wrap items-center gap-1 border-y border-border py-2">
        <Button asChild variant="ghost" size="sm"><a href={href("/explore")}>{t("Explore", "دریافت")}</a></Button>
        <Button asChild variant="ghost" size="sm"><a href={href("/assist")}>{t("Get assistance", "مدد حاصل کریں")}</a></Button>
        <Button asChild variant="outline" size="sm"><a href={href("/plan")}>{t("Event plan", "تقریب کا منصوبہ")}</a></Button>
      </nav>
      {(breadcrumb || planChip) && (
        <div className="mx-[3%] mt-3 flex flex-wrap items-center justify-between gap-3">
          {breadcrumb ? (
            <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-wider text-muted-foreground">
              {["Dignitas", ...breadcrumb].join("  /  ")}
            </nav>
          ) : <span />}
          {planChip}
        </div>
      )}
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
