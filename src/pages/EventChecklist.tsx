import { useEffect, useRef, useState } from "react";
import { ClipboardCheck, Copy, Download, Loader2, Square, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { MarketShell, useMarketLanguage } from "@/components/market/MarketShell";
import { parseChecklist, checklistText } from "@/lib/checklist";

export default function EventChecklist() {
  const { t, ur } = useMarketLanguage();
  const [description, setDescription] = useState("");
  const [output, setOutput] = useState("");
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const items = parseChecklist(output);
  const generate = async () => {
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true); setError(""); setCopied(false);
    let text = "";
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/event-checklist`, {
        method: "POST", signal: controller.signal,
        headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ description, language: ur ? "ur" : "en" }),
      });
      if (!response.ok) { const body = await response.json(); throw new Error(body.message ?? t("Checklist generation failed.", "فہرست تیار نہیں ہوسکی۔")); }
      if (!response.body) throw new Error(t("No checklist was returned.", "کوئی فہرست نہیں ملی۔"));
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let complete = false;
      setOutput(""); setChecked(new Set());
      try {
        for (;;) {
          const chunk = await reader.read();
          if (chunk.done) break;
          buffer += decoder.decode(chunk.value, { stream: true });
          const events = buffer.split("\n\n"); buffer = events.pop() ?? "";
          for (const event of events) {
            if (!event.startsWith("data: ")) continue;
            const data = JSON.parse(event.slice(6));
            if (data.type === "error") throw new Error(data.message);
            if (data.type === "text") { text += data.text; setOutput(text); }
            if (data.type === "done") complete = true;
          }
        }
      } finally { reader.releaseLock(); }
      if (!complete || parseChecklist(text).length === 0) throw new Error(t("The checklist is incomplete. Please generate again when ready.", "فہرست نامکمل ہے۔ دوبارہ تیار کریں۔"));
    } catch (e) {
      if (controller.signal.aborted) setError(t("Generation stopped. Any visible tasks are an incomplete draft.", "تیاری روک دی گئی۔ نظر آنے والی فہرست نامکمل ہے۔"));
      else setError(e instanceof Error ? e.message : t("The AI connection failed.", "AI سے رابطہ نہیں ہوسکا۔"));
    } finally { setBusy(false); abort.current = null; }
  };
  const exportText = () => checklistText(items, checked);
  return <MarketShell><main className="market-wrap py-8 pb-12">
    <p className="market-eyebrow">{t("EVENT-DAY OPERATIONS", "تقریب کے دن کے انتظامات")}</p>
    <h1 className="mt-3 text-4xl md:text-5xl">{t("Your event-day checklist", "تقریب کے دن کی فہرست")}</h1>
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <form className="min-w-0 space-y-4 lg:sticky lg:top-5" onSubmit={(e) => { e.preventDefault(); void generate(); }}>
        <label htmlFor="event-description" className="block text-sm font-medium">{t("Describe your event", "اپنی تقریب بیان کریں")}</label>
        <Textarea id="event-description" className="min-h-[200px] text-base" value={description} maxLength={6000} disabled={busy} onChange={(e) => setDescription(e.target.value)} placeholder={t("An outdoor Nikah in Sialkot for 150 guests. Guests arrive at 6 pm, dinner at 8 pm. We have children attending, a photographer and a live sound team…", "سیالکوٹ میں ۱۵۰ مہمانوں کا بیرونی نکاح۔ مہمان شام ۶ بجے، کھانا ۸ بجے۔ بچے، فوٹوگرافر اور ساؤنڈ کا عملہ بھی موجود ہوں گے…")} />
        <p className="text-xs text-muted-foreground">{t("Include location, guest count, programme, timings and special arrangements. Leave out private contact details.", "شہر، مہمان، پروگرام، اوقات اور خصوصی انتظامات لکھیں۔ نجی رابطے کی تفصیلات شامل نہ کریں۔")}</p>
        <p className="text-xs text-muted-foreground">{description.length.toLocaleString()} / 6,000</p>
        <div className="flex flex-wrap gap-2"><Button type="submit" variant="editorial" disabled={busy || description.trim().length < 20}>{busy ? <Loader2 className="animate-spin" /> : <Sparkles />}{t(busy ? "Creating checklist…" : items.length ? "Generate a new draft" : "Create checklist", busy ? "فہرست تیار ہورہی ہے…" : "فہرست تیار کریں")}</Button>{busy && <Button type="button" variant="outline" onClick={() => abort.current?.abort()}><Square />{t("Stop", "روکیں")}</Button>}</div>
        <p className="text-xs text-muted-foreground">{t("AI-generated draft. Confirm timing, responsibilities and safety with your providers. Nothing is booked or changed in your event plan.", "AI کا ابتدائی مسودہ۔ اوقات، ذمہ داری اور حفاظت فراہم کنندہ سے تصدیق کریں۔ منصوبہ تبدیل نہیں ہوگا۔")}</p>
        <p className="text-xs text-muted-foreground">{t("Kept on this screen only; download before leaving.", "صرف اس صفحے پر موجود؛ جانے سے پہلے ڈاؤن لوڈ کریں۔")}</p>
        {error && <p role="alert" className="border-s-2 border-destructive ps-3 text-sm text-destructive">{error}</p>}
      </form>
      <section className="min-w-0 border-t-2 border-primary pt-5" aria-label={t("Generated checklist", "تیار شدہ فہرست")}>
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-2xl"><ClipboardCheck className="h-5 w-5 text-primary" />{t("Event-day tasks", "تقریب کے کام")}</h2>{items.length > 0 && <span className="text-sm text-muted-foreground" role="status">{checked.size} / {items.length} {t("complete", "مکمل")}</span>}</div>
        {items.length > 0 && <div className="mt-4 flex gap-2"><Button variant="outline" size="sm" disabled={busy} onClick={async () => { try { await navigator.clipboard.writeText(exportText()); setCopied(true); } catch { setError(t("Copy failed. Download the checklist instead.", "کاپی نہیں ہوا۔ فہرست ڈاؤن لوڈ کریں۔")); } }}><Copy />{copied ? t("Copied", "کاپی ہوگئی") : t("Copy", "کاپی کریں")}</Button><Button variant="outline" size="sm" disabled={busy} onClick={() => { const url = URL.createObjectURL(new Blob([exportText()], { type: "text/plain;charset=utf-8" })); const a = document.createElement("a"); a.href = url; a.download = "dignitas-event-day-checklist.txt"; a.click(); URL.revokeObjectURL(url); }}><Download />{t("Download", "ڈاؤن لوڈ")}</Button></div>}
        <div className="mt-5" aria-busy={busy}>{items.map((item, i) => <label key={`${i}-${item.action}`} className="flex cursor-pointer items-start gap-3 border-b border-border py-4"><Checkbox aria-label={item.action} checked={checked.has(i)} className="mt-1 h-5 w-5 shrink-0" onCheckedChange={(value) => setChecked((current) => { const next = new Set(current); if (value) next.add(i); else next.delete(i); return next; })} /><span className="min-w-0"><span className="block text-xs font-medium text-primary">{item.timing}</span><span className={`mt-1 block text-sm leading-relaxed ${checked.has(i) ? "text-muted-foreground line-through" : ""}`}>{item.action}</span><span className="mt-2 block text-xs text-muted-foreground">{item.owner}</span></span></label>)}{!items.length && <div className="border-b border-border py-12 text-center"><ClipboardCheck className="mx-auto h-10 w-10 text-muted-foreground/50" /><p className="mt-4 text-sm text-muted-foreground">{busy ? t("Preparing your event-day tasks…", "تقریب کے کام تیار ہورہے ہیں…") : t("No checklist yet", "ابھی فہرست نہیں بنی")}</p></div>}</div>
      </section>
    </div>
  </main></MarketShell>;
}