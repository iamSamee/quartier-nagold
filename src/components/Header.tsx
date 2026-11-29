"use client";
/** Kompakter, klebender Header mit mobilem Menü. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { hasGallery } from "@/lib/helpers";
import { AvailButton, PhoneLink } from "./Buttons";
import { Icon } from "./Icons";

const headerNav = [
  { label: "Unterkunft", href: "/#unterkunft" },
  ...(hasGallery() ? [{ label: "Bilder", href: "/#bilder" }] : []),
  { label: "Lage", href: "/#lage" },
  { label: "Für Firmen", href: "/#firmen" },
  { label: "FAQ", href: "/#faq" },
  { label: "Kontakt", href: "/#kontakt" },
];

type Logo = { src: string; alt: string; width?: number; height?: number };

export function Header({ logo }: { logo: Logo }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="site-header">
      <div className="container-page">
        <Link href="/" className="logo-link" aria-label={`${siteConfig.name} – zur Startseite`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="logo-img" data-cms-img={siteConfig.logo} />
        </Link>

        <nav aria-label="Hauptnavigation" className="main-nav">
          <ul>
            {headerNav.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <PhoneLink className="header-phone show-xl" source="header" />
          <AvailButton source="header" className="header-cta show-sm" />
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? "close" : "menu"} className="icon icon-md" />
          </button>
        </div>
      </div>

      <nav id="mobile-navigation" aria-label="Hauptnavigation" className={open ? "mobile-nav is-open" : "mobile-nav"}>
        <ul className="container-page">
          {headerNav.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
          <li className="mobile-nav-cta">
            <AvailButton source="mobile-menu" className="btn-full" />
          </li>
          {siteConfig.phone.trim() !== "" && (
            <li className="mobile-nav-phone">
              <PhoneLink source="mobile-menu" />
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
