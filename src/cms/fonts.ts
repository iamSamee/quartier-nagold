/**
 * Zusätzliche Schriften für den Editor. next/font lädt sie beim Build herunter
 * und liefert sie vom eigenen Server aus - der Browser fragt nie bei Google an
 * (DSGVO). Ohne preload lädt der Browser eine Schrift erst, wenn sie im CMS
 * ausgewählt ist.
 */
import { DM_Sans, Inter, Lora, Manrope, Montserrat, Open_Sans, Playfair_Display } from "next/font/google";

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-manrope" });
const dmSans = DM_Sans({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-dm-sans" });
const montserrat = Montserrat({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-montserrat" });
const openSans = Open_Sans({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-open-sans" });
const lora = Lora({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-lora" });
const playfair = Playfair_Display({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-playfair" });

/** Auf <html> setzen, damit die CSS-Variablen überall verfügbar sind. */
export const fontVariables = [inter, manrope, dmSans, montserrat, openSans, lora, playfair].map((f) => f.variable).join(" ");
