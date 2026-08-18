/* ==========================================================================
   Starea Mea — Componenta semnătură: atmosfera "respirată"
   ========================================================================== */

import { ATMOFERI, PALETA } from "@/lib/moodPalettes";
import type { Stare } from "@/lib/moodPalettes";

interface AtmosphereProps {
  stare?: Stare | null;
  className?: string;
}

/**
 * Elementul de fundal care definește identitatea vizuală a aplicației.
 *
 * - Un mesh de 3 blob-uri difuze, animate lent (respirație ~5.5s).
 * - Se recolorează în 800ms când starea se schimbă.
 * - Se îngheață dacă userul are `prefers-reduced-motion`.
 * - Este singurul element animat continuu — restul UI-ului stă calm.
 *
 * IMPORTANT: acest efect e singura decizie de risc vizual lăsată libertății
 * implementării; restul interfeței e strict disciplinat în jurul lui.
 */
export default function Atmosphere({ stare, className }: AtmosphereProps) {
  const config = stare ? ATMOFERI[stare] : ATMOFERI.linistit;

  // De ce 3 blob-uri: acoperire vizuală fără "clumpiness" (niciun blob central dominant).
  // Fiecare blob e randat separat pentru a permite `transform` independent.
  return (
    <div
      className={`atmosphere-fixed pointer-events-none select-none ${className ?? ""}`}
      style={{
        background: config.gradient,
        transition: "background 800ms ease-in-out",
      }}
    >
      {/* Blob 1 — punct focal */}
      <span
        className="atmosphere-blob"
        style={{
          background: `radial-gradient(ellipse 90% 60% at 20% 30%, ${config.stop1} 0%, ${config.stop2} 50%, transparent 60%)`,
          animationDuration: config.animSpeed,
        }}
      />

      {/* Blob 2 — complementar, fază întârziată */}
      <span
        className="atmosphere-blob atmosphere-blob-2"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 80% 70%, ${config.stop2} 0%, ${PALETA.MIERE} 40%, transparent 55%)`,
          animationDuration: config.animSpeed,
          animationDelay: "-1.5s",
        }}
      />

      {/* Blob 3 — textură subțire, opacitate redusă */}
      <span
        className="atmosphere-blob-low"
        style={{
          background: `radial-gradient(ellipse 70% 40% at 50% 50%, ${PALETA.CEAFTA} 0%, transparent 50%)`,
          animationDuration: config.animSpeed,
          animationDelay: "-2.8s",
          opacity: 0.4,
        }}
      />
    </div>
  );
}
