/* ==========================================================================
   Starea Mea — Ecranul de check-in (pagina rădăcină)
   ========================================================================== */

"use client";

import { useState, useCallback } from "react";
import Atmosphere from "@/components/Atmosphere";
import CheckIn from "@/components/CheckIn";
import QuoteCard from "@/components/QuoteCard";
import type { Stare } from "@/lib/moodPalettes";
import type { Citat } from "@/lib/recommendation";
import { STARI } from "@/lib/moodPalettes";

const DEMO_QUOTES: readonly Citat[] = [
  {
    id: "demo-1",
    text: "Nu trebuie să rezolvi totul astăzi. Înseamnă doar că înțelegi că rezolvarea totală e imposibilă, nu că nu e important.",
    autor: "David Levithan",
    sourceBook: null,
    moodTags: ["stresat", "anxios", "obosit"],
    themeTags: ["muncă", "relații"],
    tone: "bland",
    lengthClass: "mediu",
  },
  {
    id: "demo-2",
    text: "Cel mai greu lucru nu e să faci ceva nou, ci să te permiti să nu mai faci ceva vechi.",
    autor: "Chuck Palahniuk",
    sourceBook: "Fight Club",
    moodTags: ["faramatavanta", "anxios"],
    themeTags: ["identitate"],
    tone: "dur",
    lengthClass: "scurt",
  },
  {
    id: "demo-3",
    text: "În fiecare moment de când ești la un capăt, tot ce contează e următorul adânc, nu ultima răsparsă.",
    autor: null,
    sourceBook: null,
    moodTags: ["linistit", "recunoscator"],
    themeTags: ["clipasprevietii"],
    tone: "bland",
    lengthClass: "lung",
  },
  {
    id: "demo-4",
    text: "Înțelegi că viața e un obiect expirabil, din moment ce nu mai e a celui dinainte, acum când nu mai e a celui de dinainte.",
    autor: "Milan Kundera",
    sourceBook: "Ignorarea europeană",
    moodTags: ["anxios", "confuz", "stresat"],
    themeTags: ["timp", "sinusitate"],
    tone: "dur",
    lengthClass: "mediu",
  },
  {
    id: "demo-5",
    text: "Spune-mi cum te numești dimpotrivă că nu ești umilit, și apoi ți-o spune și ție cum te numești cum îți spune numele.",
    autor: "Ana Blandiana",
    sourceBook: "Iarba pământul gol",
    moodTags: ["recunoscator", "linistit", "confuz"],
    themeTags: ["limbaj", "identitate"],
    tone: "bland",
    lengthClass: "mediu",
  },
];

export default function HomePage() {
  const [stareSelectata, setStareSelectata] = useState<Stare | null>(null);

  // Istoricul demo (pentru recomandare)
  const [istoricCitatIds, setIstoricCitatIds] = useState<string[]>([]);

  const handleCheckInSelectStare = useCallback((stare: Stare) => {
    setStareSelectata(stare);
  }, []);

  const handleSalveazaCitat = useCallback(
    (citatId: string) => {
      setIstoricCitatIds((ids) => [...ids, citatId]);
    },
    []
  );

  const handleDistribuieCitat = useCallback(() => {
    // Web Share API — implementare la Sprint 6
    if (navigator.share) {
      navigator.share({
        title: "Un citat pentru astăzi",
        text: "Citește acest citat din Starea Mea.",
        url: window.location.href,
      });
    }
  }, []);

  const handleAltul = useCallback(() => {
    // Simulează alegerea unui alt citat pentru aceeași stare
    setStareSelectata((s) => s);
  }, []);

  // Logica de recomandare — simplă pentru demo
  const citatAfisat = stareSelectata
    ? DEMO_QUOTES.find((q) => q.moodTags.includes(stareSelectata)) ?? null
    : null;

  // Excludă din recomandare dacă e deja în istoric
  const citatPentruStare = stareSelectata
    ? DEMO_QUOTES.find(
        (q) =>
          q.moodTags.includes(stareSelectata) &&
          !istoricCitatIds.includes(q.id)
      ) ?? DEMO_QUOTES.find((q) => q.moodTags.includes(stareSelectata)) ?? null
    : null;

  return (
    <div className="app-root">
      {/* Atmosfera e fixă, în spatele întregului viewport */}
      <Atmosphere stare={stareSelectata} />

      {/* Containerul principal — o singură coloană, centrat vertical */}
      <main className="app-main">
        {stareSelectata && citatPentruStare ? (
          <QuoteCard
            stare={stareSelectata}
            citat={citatPentruStare}
            onSalveaza={() => handleSalveazaCitat(citatPentruStare.id)}
            onDistribuie={handleDistribuieCitat}
            onAltul={handleAltul}
          />
        ) : (
          <CheckIn onSelectStare={handleCheckInSelectStare} />
        )}

        {/* Footer subtil — licență / ton */}
        <footer className="app-footer">
          <p className="text-mono">
            Starea Mea · un ritual zilnic, nu terapie
          </p>
        </footer>
      </main>
    </div>
  );
}
