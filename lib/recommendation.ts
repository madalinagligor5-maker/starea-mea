/* ==========================================================================
   Starea Mea — Motor de recomandare a citatelor
   ========================================================================== */

import type { Stare } from "./moodPalettes";

export type Citat = {
  id: string;
  text: string;
  autor: string | null;
  sourceBook: string | null;
  moodTags: string[];
  themeTags: string[];
  tone: "bland" | "dur";
  lengthClass: "scurt" | "mediu" | "lung";
};

/**
 * Alege un citat pentru o stare dată.
 *
 * Reguli de recomandare:
 * 1. Filtrează citatele după moodTags (conține starea curentă).
 * 2. Exclude ultimele MAX_HISTORY_EXCLUDE citate din istoric.
 * 3. Dacă nu rămâne niciun citat după filtrare, relaxează excludea.
 * 4. Returnează citatul aleatoriu din rezultatul filtrat.
 */
const MAX_HISTORY_EXCLUDE = 20;

export function recomandaCitat(
  stare: Stare,
  istoricCitatIds: readonly string[],
  toateCitatele:readonly Citat[]
): Citat | null {
  const excludeSet = new Set(istoricCitatIds.slice(-MAX_HISTORY_EXCLUDE));

  // Filtrează: citate cu moodTags care conține starea curentă, excluzând istoricul
  const candidate = toateCitatele.filter(
    (c) =>
      c.moodTags.includes(stare) && !excludeSet.has(c.id)
  );

  if (candidate.length > 0) {
    return candidate[Math.floor(Math.random() * candidate.length)];
  }

  // Relaxare: excluda e prea agresivă, încearcă fără excludere
  const relaxed = toateCitatele.filter((c) => c.moodTags.includes(stare));
  if (relaxed.length > 0) {
    return relaxed[Math.floor(Math.random() * relaxed.length)];
  }

  return null;
}

/**
 * Număr de citate de un anumit tip de stare
 */
export function numarCitatePerStare(
  stare: Stare,
  toateCitatele:readonly Citat[]
): number {
  return toateCitatele.filter((c) => c.moodTags.includes(stare)).length;
}
