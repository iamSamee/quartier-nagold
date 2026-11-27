/** Alle Icons als Inline-SVG. Rein dekorativ (aria-hidden) - die Bedeutung steht immer im Text daneben. */
import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  phone: <path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5L17 13l4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6.5 3Z" />,
  mail: (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </>
  ),
  train: (
    <>
      <rect x="5" y="3.5" width="14" height="12" rx="3" />
      <path d="M5 10h14M8.5 19.5 6 22M15.5 19.5 18 22M9 15.5h.01M15 15.5h.01" />
    </>
  ),
  walk: (
    <>
      <circle cx="13" cy="4" r="1.75" />
      <path d="M11 21.5 12.5 15l-2.5-2.5.8-4.2 3.2 1.7 2.5 2M10.8 8.3 8 10.5l-1 3.5M12.5 15l3 2 1 4.5" />
    </>
  ),
  factory: (
    <>
      <path d="M3 21h18M4 21V10l5 3V10l5 3V6h6v15" />
      <path d="M8.5 17h.01M13.5 17h.01M18 17h.01" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  "chevron-down": <path d="m6 9.5 6 6 6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16.5 5.2a3.25 3.25 0 0 1 0 5.6M18 14.4a6.5 6.5 0 0 1 3.5 5.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  "map-pin": (
    <>
      <path d="M12 21.5s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
      <circle cx="12" cy="10.5" r="2.75" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M12 7v5.2l3.2 2" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2.75" y="7" width="18.5" height="13" rx="2.5" />
      <path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7M2.75 12.5h18.5" />
    </>
  ),
  chat: <path d="M21 12a8 8 0 0 1-8 8H4.5l1.6-3.2A8 8 0 1 1 21 12Z" />,
  "image-placeholder": (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <circle cx="8.75" cy="10" r="1.75" />
      <path d="m3.5 17.5 5-5 4.5 4.5 3-2.5 4.5 4" />
    </>
  ),
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "icon" }: { name: IconName; className?: string }) {
  if (!paths[name]) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}

/** WhatsApp-Icon ist gefüllt statt Strich. */
export function IconWhatsapp({ className = "icon" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.83c0 1.94.53 3.76 1.46 5.32L2 22l4.98-1.6a9.85 9.85 0 0 0 5.06 1.38h.01c5.43 0 9.83-4.4 9.83-9.83A9.78 9.78 0 0 0 12.04 2Zm0 17.96h-.01a8.2 8.2 0 0 1-4.16-1.14l-.3-.18-3.1 1 1.02-3.02-.2-.31a8.14 8.14 0 0 1-1.25-4.35 8.18 8.18 0 0 1 8.18-8.17 8.13 8.13 0 0 1 5.78 2.4 8.1 8.1 0 0 1 2.39 5.78c0 4.5-3.67 8.17-8.17 8.17Zm4.48-6.12c-.24-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12s-.63.8-.77.96c-.14.17-.28.19-.52.07-.25-.13-1.04-.39-1.98-1.23a7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.02-.38.1-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.74 2.65 4.2 3.72.59.25 1.05.4 1.4.52.6.19 1.14.16 1.56.1.48-.07 1.45-.59 1.66-1.17.2-.57.2-1.06.14-1.16-.06-.1-.22-.17-.46-.29Z" />
    </svg>
  );
}

/** Kleines gefülltes Play-Symbol für die Video-Kapitelliste. */
export function IconPlaySmall({ className = "icon" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <path d="M7 4.5v15a1 1 0 0 0 1.53.85l11.7-7.5a1 1 0 0 0 0-1.7L8.53 3.65A1 1 0 0 0 7 4.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
