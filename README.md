# Sarvani Vadavalli — Developer Portfolio

Minimal, terminal-accented developer portfolio built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, and Geist fonts. Dark by default with a smooth light/dark theme toggle.

## Features

- **Hero (`~/whoami`)** — Typed `whoami` terminal prompt, word-by-word heading reveal, portrait frame, resume PDF, and direct email link.
- **Projects (`~/projects`)** — Timeline layout with expandable `$ cat <project>.json` terminal output on hover, focus, or mobile tap.
- **Stack (`~/stack`)** — Terminal-style skill groups (`$ ls <category>/`) with interactive `→ Project` usage tags.
- **Stats (`~/stats`)** — Live LeetCode 52-week submission heatmap, Easy/Medium/Hard breakdown, longest streak, and recent GitHub repository activity powered by server route handlers (`/api/github`, `/api/leetcode`) with static JSON fallbacks.
- **Achievements (`~/achievements`)** — Certifications and DSA milestones with direct certificate PDFs and profile links.
- **Contact (`~/contact`)** — Two-column contact section with one-click email copy and social links.
- **Command Palette (`Ctrl/Cmd + K` or `⌘K`)** — Fuzzy-search navigation, theme toggle, email copy, project jumps, and fun commands (`sudo hire sarvani`, `help`, `whoami`).
- **Desktop Left-Rail Mini Game** — Pong-style canvas game on viewports `>= 1280px` with `localStorage` best-score tracking.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Fonts:** Tailwind CSS v4, custom CSS design tokens (`styles/tokens.css`), `geist` (`GeistSans` & `GeistMono`)
- **UI & Motion:** Framer Motion (`LazyMotion` + `domAnimation`), `next-themes`, `cmdk`, `lucide-react`

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Create `.env.local` from `.env.example` and add a GitHub Personal Access Token (needed for the GitHub GraphQL contribution calendar and streak):

   ```env
   GITHUB_TOKEN=your_github_personal_access_token
   ```

   *(LeetCode stats are fetched from the public GraphQL endpoint and require no token; both `/api/github` and `/api/leetcode` fall back to static snapshots in `data/` if an upstream request fails.)*

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start the development server
- `npm run build` — Create an optimized production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript type checking

## Project Structure

```text
app/
  api/github/route.ts     # Cached GitHub events + GraphQL streak endpoint
  api/leetcode/route.ts   # Cached LeetCode submissions + 52-week calendar endpoint
  globals.css             # Global styles, static grain & top glow, cursor rules
  layout.tsx              # Fonts, ThemeProvider, TopBar, LazyExtras
  page.tsx                # Main portfolio page sections
components/               # UI sections, Heatmap, CommandPalette, CustomCursor, GameRail
data/                     # Personal profile, projects, skills, achievements, snapshots
lib/                      # GitHub & LeetCode fetchers, shared types, time helpers
public/                   # Portrait, resume.pdf, certificate PDFs
styles/tokens.css         # Light/dark theme & heatmap color tokens
```

## Deploy on Vercel

1. Push the repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add `GITHUB_TOKEN` in **Project Settings → Environment Variables**.
4. Deploy.
