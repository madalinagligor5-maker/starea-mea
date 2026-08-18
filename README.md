# Starea Mea

> Un minut pentru claritate, calm și echilibru.

**Starea Mea** este o PWA de wellbeing în limba română. La fiecare zi, răspunzi la
„Cum te simți astăzi?", iar aplicația îți oferă un citat personalizat dintr-o bază de
peste 5000 de citate, tagate pe stare emoțională, temă și ton — nu conținut static,
ci un motor de recomandare.

Nu e aplicație medicală, nu e terapie — e instrument de reflecție și ritual zilnic.

---

## Stack

| Strat       | Tool                                                      |
|-------------|-----------------------------------------------------------|
| Frontend    | Next.js (App Router, 16)                                  |
| Stilizare   | Tailwind CSS v4 (tokens custom, nicio culoare implicită)  |
| Bază de date | Supabase (Postgres)                                       |
| Auth        | Supabase Auth (email + Google, opțional)                  |
| Tipografie  | Fraunces (citate) · Sora (UI) · IBM Plex Mono (utilitar)  |
| Push        | OneSignal (notificare zilnică, Sprint 7)                  |
| Imagini OG  | @vercel/og (generare dinamică, Sprint 6)                 |
| PWA         | manifest.json + Git Credential Manager                   |
| Hosting     | Vercel                                                    |

---

## Cum funcționează

1. La fiecare deschidere a aplicației, prima întrebare e: **„Cum te simți astăzi?"**
2. Alegi una dintre 7 stări emoționale (fără emoji — text simplu, serios):
   `Stresat`, `Obosit`, `Fără motivație`, `Anxios`, `Liniștit`, `Recunoscător`, `Confuz`
3. Aplicația îți recomandă un citat din baza de date, excluzând ultimele 20 citate
   văzute (evită repetiția).
4. Poți **salva** citatul în colecția personală, **distribui**-l (Web Share API) sau
   alege **„încă unul"**.

Fiecare stare are propria **atmosferă vizuală** — un gradient mesh difuz, animat lent
ca o respirație (~5.5s), care se recolorează în timp real când schimbi stare.

---

## Dezvoltare locală

```bash
cd starea-mea
npm run dev      # Next.js dev server pe http://localhost:3000
npm run build    # build production (webpack, nu Turbopack pe Windows)
npm run lint     # ESLint
```

> **De ce `--webpack` în build?** Turbopack nu suportă nativ platforma Windows
> (win32/x64) fără binding-uri native. Pe Windows, `next build` trebuie să folosească
> Webpack. Pe Linux/Mac, Turbopack funcționează normal.

---

## Structura proiectului

```
starea-mea/
├── app/
│   ├── globals.css         # sistem de design + componenta atmosferă
│   ├── layout.tsx          # root layout, metă PWA, fonturi Google
│   ├── page.tsx            # pagina de check-in → citat (bucla principală)
│   └── ...
├── components/
│   ├── Atmosphere.tsx      # elementul semnătură: gradient mesh + respirație
│   ├── CheckIn.tsx         # ecranul de check-in zilnic
│   └── QuoteCard.tsx       # afișare citat cu acțiuni (salvează, distribuie, altul)
├── lib/
│   ├── moodPalettes.ts     # paletă + mapare stare→gradient + ritm respirație
│   ├── recommendation.ts   # motor recomandare (exclude istoricul)
│   └── supabase.ts         # client Supabase (graceful în dev)
├── public/
│   ├── manifest.json       # manifest PWA (standalone, theme-color, icon-uri)
│   ├── icons/
│   │   ├── icon-192.png    # icon PWA 192×192 (generat din SVG cu sharp)
│   │   └── icon-512.png    # icon PWA 512×512
│   └── ...
├── scripts/
│   └── png-from-svg.js     # conversie SVG → PNG pentru icon-uri PWA
└── next.config.ts
```

---

## Sistemul de design

### Paletă (6 culori denumite)

| Nume            | Hex       | Rol                                      |
|-----------------|-----------|------------------------------------------|
| Cerneală        | `#2B2438` | text principal, prim-plan                |
| Amurg           | `#6B5B95` | accent principal, interacțiuni           |
| Nisip Umed      | `#E7E1D6` | fundal deschis                           |
| Ceață           | `#B8B2C7` | carduri, diviziuni, stări inactive       |
| Miere           | `#D4A24C` | accent Premium / highlight               |
| Mușchi          | `#5C7A5C` | stări calme, confirmări pozitive        |

### Anti-tipare interzise (specificația 3.6)

Nu există în interfață:
- Fundal crem + serif contrastant + accent teracotă/portocaliu
- Fundal aproape negru + un singur accent verde-acid sau vermillion
- Carduri albe cu `border-radius: 12px` + `box-shadow` generică (margine fină în Ceață)
- Grid de 3 feature-uri cu iconiță + titlu + o propoziție (pattern SaaS landing page)
- Iconițe emoji pentru stările emoționale (text simplu, serios)
- Butoane cu gradient + hover care doar schimbă opacitatea

### Componenta semnătură — „Atmosfera respirată"

Un gradient mesh full-viewport, compus din 3 blob-uri difuze (`filter: blur(80px)`),
animate cu `@keyframes breathe` pe `transform: scale()` și `opacity`, cu un ritm de
5.5 secunde (cycle de respirație calmă). Singurul element animat constant al aplicației.
Restul UI-ului stă calm și disciplinat.

---

## Roadmap (sprint-uri)

1. **Fundația PWA** ✅ — Next.js, Supabase, Vercel, manifest, build verde
2. **Bază de date** — schema Supabase, import 5000 citate (Sprint 2)
3. **Bucla centrală** — CheckIn → recomandare → QuoteCard, PostHog din prima zi
4. **Sistemul de design** ✅ — paletă, tipografie, componenta Atmosphere
5. **SEO** — pagini publice per citat, sitemap dinamic
6. **Share** — @vercel/og, Web Share API
7. **Retenție** — OneSignal, prompt de instalare PWA custom
8. **Monetizare** — Stripe, gating Premium
9. **TWA** — publicare pe Google Play prin Bubblewrap (opțional)

---

## Contribuție

Proiectul e under construction — orice contribuție la structura de date, la motorul
de recomandare sau la sistemul de design e benvenită.

---

## Licență

Propriu. Contact: [madalinagligor5@gmail.com](mailto:madalinagligor5@gmail.com)
