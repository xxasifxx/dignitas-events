import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { journeyHref } from "@/lib/planner/navigation";
import logo from "@/assets/logo-mark.png";

export function useMarketLanguage() {
  const location = useLocation();
  const ur = new URLSearchParams(location.search).get("lang") === "ur";
  const t = (en: string, translated: string) => ur ? translated : en;
  const href = (path: string, extra?: Record<string, string | undefined>) => journeyHref(path, location.search, extra, window.location.hostname);
  return { ur, t, href, location };
}

export function MarketShell({ children, business, category }: { children: ReactNode; business?: string; category?: string }) {
  const { ur, t, href, location } = useMarketLanguage();
  const hasPlan = new URLSearchParams(location.search).has("p");
  return <div dir={ur ? "rtl" : "ltr"} lang={ur ? "ur" : "en"} className="market min-h-screen bg-background text-foreground">
    <div className="border-b border-border bg-secondary/50 px-5 py-2 text-center text-xs text-muted-foreground">{t("DESIGN REVIEW · Fictional businesses, illustrative prices. Nothing is booked.", "ڈیزائن جائزہ · فرضی کاروبار اور مثالی قیمتیں۔ کوئی بکنگ نہیں ہوئی۔")}</div>
    <header className="market-header market-wrap flex flex-wrap items-center justify-between gap-2 py-3">
      <a href={href("/")} className="flex min-w-0 items-center gap-2" aria-label="Dignitas home">
        <img src={logo} alt="" width={80} height={80} className={business ? "h-10 w-10 object-contain" : "h-11 w-11 object-contain"} />
        <span className={business ? "text-xs text-muted-foreground" : "font-serif text-2xl"}>{business ? t("Connected by Dignitas", "Dignitas کے ساتھ") : "Dignitas"}<span className="block hidden text-[10px] uppercase text-muted-foreground md:block">{business ? category : t("Events & participating businesses", "تقریبات اور شریک کاروبار")}</span></span>
      </a>
      <nav aria-label="Main navigation" className="order-3 flex w-full flex-wrap items-center gap-1 border-t border-border pt-2 sm:order-none sm:w-auto sm:border-0 sm:pt-0">
        <Button asChild variant="ghost" size="sm"><a aria-current={location.pathname === "/explore" ? "page" : undefined} href={href("/explore")}>{t("Explore", "دریافت")}</a></Button>
        <Button asChild variant="ghost" size="sm"><a aria-current={location.pathname === "/assist" ? "page" : undefined} href={href("/assist")}>{t("Get assistance", "مدد حاصل کریں")}</a></Button>
        <Button asChild variant="ghost" size="sm"><a aria-current={location.pathname === "/checklist" ? "page" : undefined} href={href("/checklist")}>{t("Checklist", "کاموں کی فہرست")}</a></Button>
        <Button asChild variant="outline" size="sm"><a aria-current={location.pathname === "/plan" ? "page" : undefined} href={href("/plan")}><CalendarDays />{hasPlan ? t("Your event", "آپ کی تقریب") : t("Event plan", "تقریب کا منصوبہ")}</a></Button>
      </nav>
      <div className="flex items-center gap-1"><Button asChild variant="ghost" size="sm"><a href={href(location.pathname, { lang: ur ? undefined : "ur" })} lang={ur ? "en" : "ur"}>{ur ? "English" : "اردو"}</a></Button><ThemeToggle /></div>
    </header>
    {business && <div className="market-wrap flex flex-wrap items-center justify-between gap-3 border-t border-border py-3"><span className="font-serif text-xl">{business}</span><Button asChild variant="link" size="sm"><a href={href("/plan")}>{t("Back to your event", "اپنی تقریب پر واپس")} <ArrowUpRight /></a></Button></div>}
    {children}
    <footer className="mt-12 border-t border-border"><div className="market-wrap flex flex-wrap items-center justify-between gap-4 py-8"><span className="font-serif text-xl">Dignitas</span><p className="text-xs text-muted-foreground">{t("An event enquiry begins availability checks and quotations. It is not a booking.", "درخواست دستیابی اور قیمت کی تصدیق کے لیے ہے؛ یہ بکنگ نہیں ہے۔")}</p><Button asChild variant="link" size="sm"><a href={href("/participate")}>{t("For participating businesses", "کاروبار کے لیے")}</a></Button></div></footer>
  </div>;
}