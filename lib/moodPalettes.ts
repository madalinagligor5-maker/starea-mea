/* ==========================================================================
   Starea Mea — Sistem de design: paletă + atmosfere emoționale
   ========================================================================== */

/** Paleta de bază (6 culori denumite) */
export const PALETA = {
  CERNEALA: "#2B2438", // text principal, prim-plan
  AMURG: "#6B5B95", // accent principal, interacțiuni
  NISIP_UMED: "#E7E1D6", // fundal deschis
  CEAFTA: "#B8B2C7", // carduri, diviziuni, stări inactive
  MIERE: "#D4A24C", // accent Premium / highlight
  MUSCHI: "#5C7A5C", // stări calme, confirmări pozitive
} as const;

/** Tipuri de stare emoțională */
export type Stare =
  | "stresat"
  | "obosit"
  | "faramatavanta"
  | "anxios"
  | "linistit"
  | "recunoscator"
  | "confuz";

/** Mapare stare → config atmosferă (gradient + rhythm) */
export const ATMOFERI: Record<
  Stare,
  {
    label: string;
    gradient: string; // CSS background-image radial
    stop1: string; // culoare de start
    stop2: string; // culoare de sfârșit
    ritmSecunde: number; // durata ciclului de respirație
    animSpeed: string; // velocitatea animației CSS
  }
> = {
  stresat: {
    label: "Stresat",
    stop1: PALETA.CERNEALA,
    stop2: PALETA.AMURG,
    ritmSecunde: 4.5,
    animSpeed: "4.5s",
    gradient: `radial-gradient(ellipse 80% 60% at 20% 30%, ${PALETA.CERNEALA} 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 70%, ${PALETA.AMURG} 0%, transparent 55%)`,
  },
  obosit: {
    label: "Obosit",
    stop1: PALETA.CEAFTA,
    stop2: PALETA.NISIP_UMED,
    ritmSecunde: 6.5,
    animSpeed: "6.5s",
    gradient: `radial-gradient(ellipse 90% 50% at 50% 40%, ${PALETA.CEAFTA} 0%, transparent 65%), radial-gradient(ellipse 70% 50% at 30% 80%, ${PALETA.NISIP_UMED} 0%, transparent 50%)`,
  },
  faramatavanta: {
    label: "Fără motivație",
    stop1: PALETA.CEAFTA,
    stop2: PALETA.CERNEALA,
    ritmSecunde: 5.0,
    animSpeed: "5s",
    gradient: `radial-gradient(ellipse 60% 40% at 50% 50%, ${PALETA.CEAFTA} 0%, transparent 60%), radial-gradient(ellipse 80% 40% at 70% 30%, ${PALETA.CERNEALA} 0%, transparent 50%)`,
  },
  anxios: {
    label: "Anxios",
    stop1: PALETA.AMURG,
    stop2: PALETA.CERNEALA,
    ritmSecunde: 3.8,
    animSpeed: "3.8s",
    gradient: `radial-gradient(ellipse 70% 60% at 30% 20%, ${PALETA.AMURG} 0%, transparent 55%), radial-gradient(ellipse 80% 50% at 70% 80%, ${PALETA.CERNEALA} 0%, transparent 50%)`,
  },
  linistit: {
    label: "Liniștit",
    stop1: PALETA.MUSCHI,
    stop2: PALETA.NISIP_UMED,
    ritmSecunde: 6.0,
    animSpeed: "6s",
    gradient: `radial-gradient(ellipse 90% 60% at 50% 50%, ${PALETA.MUSCHI} 0%, transparent 65%), radial-gradient(ellipse 70% 50% at 20% 70%, ${PALETA.NISIP_UMED} 0%, transparent 45%)`,
  },
  recunoscator: {
    label: "Recunoscător",
    stop1: PALETA.MIERE,
    stop2: PALETA.NISIP_UMED,
    ritmSecunde: 5.5,
    animSpeed: "5.5s",
    gradient: `radial-gradient(ellipse 80% 55% at 40% 30%, ${PALETA.MIERE} 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 70% 70%, ${PALETA.NISIP_UMED} 0%, transparent 50%)`,
  },
  confuz: {
    label: "Confuz",
    stop1: PALETA.CEAFTA,
    stop2: PALETA.AMURG,
    ritmSecunde: 4.2,
    animSpeed: "4.2s",
    gradient: `radial-gradient(ellipse 60% 50% at 20% 60%, ${PALETA.CEAFTA} 0%, transparent 55%), radial-gradient(ellipse 70% 60% at 80% 30%, ${PALETA.AMURG} 0%, transparent 50%)`,
  },
};

/** Toate stările disponibile, în ordinea din spec */
export const STARI: Stare[] = [
  "stresat",
  "obosit",
  "faramatavanta",
  "anxios",
  "linistit",
  "recunoscator",
  "confuz",
];

/** Reverse lookup: gradient CSS string dintr-o stare */
export function gradientDinStare(stare: Stare): string {
  return ATMOFERI[stare]?.gradient ?? ATMOFERI.linistit.gradient;
}

/** Durata respirației pentru o stare */
export function ritmStare(stare: Stare): number {
  return ATMOFERI[stare]?.ritmSecunde ?? 5.5;
}
