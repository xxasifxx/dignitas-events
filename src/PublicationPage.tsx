import { useEffect, useRef } from "react";
import { MarketShell } from "./components/market/MarketShell";

export default function PublicationPage() {
  const frame = useRef<HTMLIFrameElement>(null);
  const template = document.querySelector<HTMLTemplateElement>("#publication-document");
  const source = template?.content.textContent;
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let observer: ResizeObserver | undefined;
    function observe() {
      observer?.disconnect();
      const body = element?.contentDocument?.body;
      if (!element || !body) return;
      const resize = () => { element.style.height = Math.ceil(body.getBoundingClientRect().height) + "px"; };
      observer = new ResizeObserver(resize);
      observer.observe(body);
      resize();
    }
    element.addEventListener("load", observe);
    observe();
    return () => { element.removeEventListener("load", observe); observer?.disconnect(); };
  }, [source]);
  const article = source
    ? <iframe ref={frame} title={document.title} srcDoc={source} style={{ display: "block", width: "100%", border: 0 }} />
    : <p>This publication page is unavailable.</p>;
  return <MarketShell>{article}</MarketShell>;
}
