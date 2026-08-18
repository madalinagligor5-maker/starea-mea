/* ==========================================================================
   Starea Mea — CheckIn: primul ecran funcțional
   ========================================================================== */

"use client";

import { useState } from "react";
import type { Stare } from "@/lib/moodPalettes";
import { STARI, ATMOFERI } from "@/lib/moodPalettes";

interface CheckInProps {
  onSelectStare: (stare: Stare) => void;
}

/**
 * CheckIn — ecranul de check-in zilnic.
 *
 * Design notes (din spec 3):
 * - Fără iconițe emoji pe stări — text simplu, serios.
 * - Butoane simple, fără hover-uri bouncy — tranziție liniară către stare selectată.
 * - „Cum te simți astăzi?" e întrebarea centrală, nu un placeholder de marketing.
 */
export default function CheckIn({ onSelectStare }: CheckInProps) {
  const [stareaSelectata, setStareaSelectata] = useState<Stare | null>(null);

  const handleSelect = (stare: Stare) => {
    setStareaSelectata(stare);
    // Delay mic (100ms) pentru a permite UI-ul să reacționeze vizual înainte de navigare
    setTimeout(() => onSelectStare(stare), 80);
  };

  const handleReset = () => {
    setStareaSelectata(null);
  };

  return (
    <div className="checkin-container">
      {/* Întrebarea centrală — tipografie corp, nu display */}
      <h1 className="checkin-title">Cum te simți astăzi?</h1>

      <p className="checkin-subtitle">
        Un minut pentru claritate, calm și echilibru.
      </p>

      {/* Lista de stări — ordinea din spec, fără emoji */}
      <div className="checkin-stari" role="group" aria-label="Stări emoționale">
        {STARI.map((stare) => {
          const config = ATMOFERI[stare];
          const isActive = stareaSelectata === stare;

          return (
            <button
              key={stare}
              className={`
                stare-button
                ${isActive ? "stare-active" : ""}
              `}
              onClick={() => handleSelect(stare)}
              aria-pressed={isActive}
              aria-label={`Selectează stare: ${config.label}`}
              title={config.label}
            >
              <span className="stare-label">{config.label}</span>
              {isActive && <span className="stare-confirmation" aria-hidden="true">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Reset — opțional, în colțul dreapta-jos */}
      {stareaSelectata && (
        <button
          className="checkin-reset"
          onClick={handleReset}
          aria-label="Revino la ecranul de check-in"
        >
          ← Revino
        </button>
      )}

      {/* Meta — subtire, utilitar */}
      <p className="checkin-meta">
        <span className="text-mono">spre atmosfera ta</span>
      </p>
    </div>
  );
}
