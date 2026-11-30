# WebPorto

Personal portfolio website built with React, TypeScript, Tailwind CSS, and Vite.

## Getting Started

**Prerequisites:** Node.js (v18+)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Scripts

- `npm run dev` — Start local Vite dev server on port `3000`
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run TypeScript typechecking (`tsc --noEmit`)

## Animasi & scroll

- **Lenis** (`src/lib/smoothScroll.tsx`) menangani smooth scroll dan berbagi satu ticker dengan GSAP.
- **GSAP + ScrollTrigger** menangani judul per kata (`WordHeading`) dan halaman judul antar-bagian (`PageStages.tsx`).
  Klik menu navbar mendarat di halaman animasi yang judulnya sudah tersusun (lihat `registerNavTarget`).
- **Motion** menangani animasi masuk kartu, hover, dan folder certificate (`CategoryFolders.tsx`).
- Mengatur panjang tiap halaman judul: ubah prop `pin` di `PageStages.tsx` (kelipatan tinggi layar).
