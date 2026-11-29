"use client";
/**
 * Browser-Teil des CMS auf der Website:
 * - CmsLabelsProvider: Texte, die Client-Komponenten brauchen (z. B. Haupt-Button)
 * - CmsBridge: Live-Vorschau, wenn die Seite im Editor (/admin) eingebettet ist.
 *   Außerhalb des Editors tut sie nichts.
 */
import { createContext, useContext, useEffect, type ReactNode } from "react";

const LabelsContext = createContext<Record<string, string>>({});

export function CmsLabelsProvider({ labels, children }: { labels: Record<string, string>; children: ReactNode }) {
  return <LabelsContext.Provider value={labels}>{children}</LabelsContext.Provider>;
}

export const useCmsLabel = (key: string): string => useContext(LabelsContext)[key] ?? "";

// ---------------------------------------------------------------------------
// Live-Vorschau
// ---------------------------------------------------------------------------
export type PreviewState = {
  texts: Record<string, string>;
  images: Record<string, { src: string; alt?: string }>;
  css: string;
};

export type EditorMessage = { type: "cms:state"; state: PreviewState } | { type: "cms:highlight"; key: string | null };
export type PreviewMessage = { type: "cms:ready" } | { type: "cms:select"; kind: "text" | "image"; key: string };

const PREVIEW_CSS = `
[data-cms],[data-cms-img]{cursor:pointer}
[data-cms]:hover,[data-cms-img]:hover{outline:2px dashed #3b82f6;outline-offset:3px}
.cms-selected{outline:2px solid #3b82f6!important;outline-offset:3px;background-color:rgba(59,130,246,.08)}
`;

export function CmsBridge() {
  useEffect(() => {
    if (window.parent === window) return;
    const origin = window.location.origin;
    const post = (msg: PreviewMessage) => window.parent.postMessage(msg, origin);
    let state: PreviewState | null = null;
    let frame = 0;

    const helper = document.createElement("style");
    helper.textContent = PREVIEW_CSS;
    const theme = document.createElement("style");
    document.head.append(helper, theme);

    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    });

    function apply() {
      if (!state) return;
      observer.disconnect();
      document.querySelectorAll<HTMLElement>("[data-cms]").forEach((el) => {
        const value = state!.texts[el.dataset.cms!];
        if (value !== undefined && el.textContent !== value) el.textContent = value;
      });
      document.querySelectorAll<HTMLImageElement>("img[data-cms-img]").forEach((el) => {
        const key = el.dataset.cmsImg!;
        const override = state!.images[key];
        const src = override?.src ?? key;
        if (el.getAttribute("src") !== src) {
          el.removeAttribute("srcset");
          el.src = src;
        }
        if (override?.alt !== undefined && el.alt && el.alt !== override.alt) el.alt = override.alt;
      });
      theme.textContent = state.css;
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    }

    function highlight(key: string | null) {
      document.querySelectorAll(".cms-selected").forEach((el) => el.classList.remove("cms-selected"));
      if (!key) return;
      const sel = `[data-cms="${CSS.escape(key)}"],[data-cms-img="${CSS.escape(key)}"]`;
      const els = [...document.querySelectorAll<HTMLElement>(sel)];
      els.forEach((el) => el.classList.add("cms-selected"));
      const visible = els.find((el) => el.offsetParent !== null);
      visible?.scrollIntoView({ block: "center", behavior: "smooth" });
    }

    const onMessage = (e: MessageEvent<EditorMessage>) => {
      if (e.origin !== origin || e.source !== window.parent) return;
      if (e.data?.type === "cms:state") {
        state = e.data.state;
        apply();
      } else if (e.data?.type === "cms:highlight") {
        highlight(e.data.key);
      }
    };

    // Klick auf ein bearbeitbares Element wählt es im Editor aus.
    // Links zu anderen Seiten und Formular-Absendungen sind in der Vorschau gesperrt.
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      const el = target.closest<HTMLElement>("[data-cms],[data-cms-img]");
      if (el) {
        e.preventDefault();
        e.stopPropagation();
        post(el.dataset.cms ? { type: "cms:select", kind: "text", key: el.dataset.cms } : { type: "cms:select", kind: "image", key: el.dataset.cmsImg! });
        return;
      }
      const link = target.closest("a");
      if (link) {
        const url = new URL(link.href, window.location.href);
        const samePage = url.origin === origin && url.pathname === window.location.pathname && url.hash;
        if (!samePage) e.preventDefault();
      }
    };
    const onSubmit = (e: Event) => e.preventDefault();

    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    post({ type: "cms:ready" });

    return () => {
      observer.disconnect();
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      helper.remove();
      theme.remove();
    };
  }, []);
  return null;
}
