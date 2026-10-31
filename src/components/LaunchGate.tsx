import { useEffect, useState, type ReactNode } from "react";
import { getLaunchState, isSiteOpen } from "@/lib/launch";
import { ThemeToggle } from "@/components/ThemeToggle";
import logo from "@/assets/logo-mark.png";

export function LaunchGate({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(Date.now);
  const countdown = getLaunchState(now);

  useEffect(() => {
    if (isSiteOpen(now)) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    const refresh = () => setNow(Date.now());
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [countdown.launched, now]);

  if (isSiteOpen(now)) return <>{children}</>;

  const units = [
    { label: "Days", value: countdown.days },
    { label: "Hours", value: countdown.hours },
    { label: "Minutes", value: countdown.minutes },
    { label: "Seconds", value: countdown.seconds },
  ];

  return (
    <div className="min-h-svh flex flex-col bg-background text-foreground">
      <div className="flex items-start justify-between px-[3%] pt-4">
        <a href="/" aria-label="Dignitas home" className="block w-24 md:w-32">
          <img src={logo} alt="Dignitas" className="block h-auto w-full" />
        </a>
        <ThemeToggle />
      </div>
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
        <p className="mb-5 text-sm uppercase text-primary">Launching December 1</p>
        <h1 className="font-serif text-6xl sm:text-8xl !tracking-normal">Dignitas</h1>
        <p className="mt-5 max-w-md text-lg text-muted-foreground">Dreams don’t need to be depreciated to become reality.</p>
        <div className="mx-auto my-10 h-px w-16 bg-primary/60" />
        <div role="timer" aria-label="Time until Dignitas launches" className="grid w-full max-w-xl grid-cols-4 divide-x divide-border">
          {units.map(({ label, value }) => (
            <div key={label} className="px-2">
              <span className="block font-serif text-4xl tabular-nums leading-none sm:text-6xl">{String(value).padStart(2, "0")}</span>
              <span className="mt-4 block text-xs text-muted-foreground sm:text-sm">{label}</span>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-muted-foreground">December 1, 2026 · 12:00 AM Pakistan time</p>
      </main>
      <footer className="px-5 py-6 text-center text-xs text-muted-foreground">© 2026 Dignitas Events</footer>
    </div>
  );
}