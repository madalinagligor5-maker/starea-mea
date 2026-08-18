/* ==========================================================================
   Starea Mea — QuoteCard: afișare citat după check-in
   ========================================================================== */

import type { Citat } from "@/lib/recommendation";

interface QuoteCardProps {
  citat: Citat;
  stare: string;
  onSalveaza?: () => void;
  onDistribuie?: () => void;
  onAltul?: () => void;
  className?: string;
}

/**
 * QuoteCard — ecranul de citat după selecția stării.
 *
 * Design notes (din spec 3):
 * - Textul citatului e exclusiv în Fraunces (display), niciodată în Sora.
 * - Autorul e italic, în Sora.
 * - Butoanele descriu acțiunea exactă: „salvează", „încă unul", „distribuie".
 * - Fără carduri albe cu border-radius 12px + box-shadow — margine fină în Ceață.
 *
 * Fiecare stare are propria atmosferă, deci card-ul e arhitectural,
 * nu decoativ — spatiul alb din jur e parte a compoziției, nu gol.
 */
export default function QuoteCard({
  citat,
  stare,
  onSalveaza,
  onDistribuie,
  onAltul,
  className,
}: QuoteCardProps) {
  // Limita de caractere pentru citatul de pe ecran — nu strică pe display
  const textDisplay = citat.text;

  return (
    <div className={`quote-card-container ${className ?? ""}`}>
      {/* Autor — fără iconiță, text simplu */}
      {citat.autor && (
        <p className="quote-card-autor">
          <span className="text-mono">— {citat.autor}</span>
        </p>
      )}

      {/* Textul citatului — exclusiv Fraunces */}
      <blockquote className="quote-card-text text-display">
        {textDisplay}
      </blockquote>

      {/* Tag-uri de stare — utilitar, IBM Plex Mono */}
      <div className="quote-card-tags">
        {citat.moodTags.map((tag) => (
          <span key={tag} className="tag-text text-mono">
            {tag}
          </span>
        ))}
        {citat.themeTags.length > 0 && (
          <>
            <span className="tag-separator text-mono" aria-hidden="true">·</span>
            {citat.themeTags.map((tag) => (
              <span key={tag} className="tag-text text-mono">
                {tag}
              </span>
            ))}
          </>
        )}
      </div>

      {/* Lungime — meta informație */}
      {citat.lengthClass && (
        <p className="quote-card-length text-mono">
          {citat.lengthClass === "scurt"
            ? "scurt"
            : citat.lengthClass === "mediu"
            ? "mediu"
            : "lung"}
        </p>
      )}

      {/* Butoane — acțiune exactă, nu „Trimite!" */}
      <div className="quote-card-actions">
        <button
          className="btn-primary"
          onClick={onSalveaza}
          aria-label="Salvează citatul"
        >
          Salvează
        </button>

        <button
          className="btn-secondary"
          onClick={onAltul}
          aria-label="Alege alt citat"
        >
          Încă unul
        </button>

        {onDistribuie && (
          <button
            className="btn-secondary"
            onClick={onDistribuie}
            aria-label="Distribuie citatul"
          >
            Distribuie
          </button>
        )}
      </div>

      {/* Mesaj gol — ecranul fără citate salvate e o invitație */}
      {!citat.autor && stare && (
        <p className="quote-card-empty">
          Starea „{stare}" încă nu are citate asociate.
        </p>
      )}
    </div>
  );
}
