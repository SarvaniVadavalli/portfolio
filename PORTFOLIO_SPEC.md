# Portfolio Spec: Sarvani Vadavalli

A minimal, developer-feel portfolio for internship and job applications.
Fresh design. Works equally well in light and dark themes. **Dark by default.**

---

## 1. Goals

1. A recruiter understands **who I am, what I build, and that I'm active** within 10 seconds.
2. Feels like a developer made it, without being cryptic or cluttered.
3. Two memorable touches nobody else has: a **live GitHub + LeetCode log** and a **command palette** (plus terminal output on project hover).
4. Fast, accessible, responsive, readable in both themes.

## 2. Design principles

- **Minimal, not empty.** One strong element per section; whitespace is deliberate.
- **Terminal accents, not a terminal.** Mono labels, prompt lines, a blinking cursor, small code-ish details. The page itself stays a normal readable site.
- **Motion with meaning.** Medium animation: scroll reveals, a typing effect, hover details. No decoration for its own sake.
- **No cards, no shadows, no glass, no grid or particle backgrounds.** Flat solid background.
- **Same layout and type weights in both themes.** Only colour tokens change.

## 3. Design tokens

Pure neutral base with a slate/teal developer accent.

| Token | Light | Dark (default) |
|-------|-------|------|
| `--bg` | `#FFFFFF` | `#0A0A0A` |
| `--surface` | `#F5F5F5` | `#121212` |
| `--border` | `#E5E5E5` | `#262626` |
| `--text` | `#0A0A0A` | `#EDEDED` |
| `--muted` | `#6B6B6B` | `#8F8F8F` |
| `--accent` | `#0F766E` (deep teal) | `#2DD4BF` (mint-teal) |
| `--accent-soft` | `#CCEBE7` | `#0F2E2B` |

- Heatmap scale (5 levels): `--surface → accent-soft → accent at 45% → accent at 75% → accent`.
- Check AA contrast for text and accent on `--bg` in both themes.
- Selection colour: `--accent-soft` background, `--text` colour.

### Typography

- **Geist Sans** (body, headings) and **Geist Mono** (labels, prompts, dates, tech lists, live log, command palette). Use the `geist` package with `next/font`.
- Scale (desktop / mobile):
  - Display: 64 / 40, weight 600, line-height 1.05, tracking -0.03em
  - H2: 30 / 24, weight 600
  - Body: 17 / 16, weight 400, line-height 1.65, **max line length 62ch**
  - Mono label: 13 / 12, weight 500
- Mono is for: prompt lines, section labels (`~/projects`), dates, tech stacks, live log, palette, hover output.

### Layout

- Content max-width 960px, centred. Section spacing 96px desktop / 64px mobile. 8px spacing grid.
- One continuous scroll. Sticky slim top bar: `sarvani@portfolio` on the left, anchor links, a `⌘K` hint button, the theme toggle on the right.

## 4. Theme toggle

- Sun/moon icon button in the top bar.
- **Smooth fade** (about 300 ms): use the View Transitions API crossfade where supported; otherwise a CSS transition on `background-color`, `color`, `border-color`.
- `next-themes`: default `dark`, remembers choice, no flash on load. Icons swap with a small rotate/fade.
- Respect `prefers-reduced-motion` (instant swap).

## 5. Sections

| # | Section | Label | Purpose |
|---|---------|-------|---------|
| 1 | Hero + About | `~/whoami` | Name, role, intro, photo, links |
| 2 | Live Log | `~/activity` | Real GitHub + LeetCode events |
| 3 | Projects | `~/projects` | Timeline rows |
| 4 | Skills | `~/stack` | Grouped lists |
| 5 | Stats | `~/stats` | GitHub + LeetCode heatmaps and numbers |
| 6 | Achievements | `~/achievements` | Hackathon, certification |
| 7 | Contact | `~/contact` | Email and links |

### 5.1 Hero + About (balanced, with terminal touches)

Two columns (stack on mobile).

- **Left:**
  - A prompt line that types out once: `sarvani@portfolio:~$ whoami` with a blinking block cursor.
  - Heading: **"Hi, I'm Sarvani."**
  - Role line: B.Tech CSE student building full-stack and ML projects.
  - 2 to 3 sentence intro (About lives here; no separate About section).
  - Buttons: Resume, GitHub, LinkedIn.
  - Mono status line: `● open to internships · Hyderabad, IN`.
- **Right:** photo in a thin-bordered rounded frame with a tiny window title bar (`sarvani.jpg`), and a mono caption under it: `currently building: <project>`.
- Entry animation: prompt types (about 700 ms), then heading, text, photo fade up in a 100 ms stagger.

### 5.2 Live Log (mandatory)

A compact terminal-style feed placed right after the hero.

```
$ tail -f activity.log
● 2h ago   github    pushed to unimeet            "fix: appointment slot overlap"
● 5h ago   leetcode  solved (Medium)              "Subarrays with K Different Integers"
● 1d ago   github    pushed to portfolio          "feat: command palette"
```

- Latest **5 to 8** events from GitHub and LeetCode, merged by time.
- New entries type in with a short stagger; refresh every 5 minutes, paused when the tab is hidden.
- Source tags coloured: GitHub in `--accent`, LeetCode in `--muted` (or a second subtle tone).
- Relative time in the row, absolute time in the tooltip.
- Error/empty state: last cached snapshot with `last synced <time>`; never a blank box.

### 5.3 Projects: timeline rows (no cards)

A thin vertical line on the left with a node per project; each row:

```
2025  ●  UniMeet                                    repo ↗  live ↗
         Faculty appointment platform. One-line impact.
         React · Node.js · Express · MongoDB
```

- Projects: **UniMeet** (MERN faculty appointment platform), **Deepfake Image Detection** (CNN, TensorFlow, OpenCV), **Hospital Management System** (MySQL).
- Max 2 lines of description; tech in mono.
- **Hover/focus output:** a small terminal-style panel expands under the row (or beside it on wide screens):

```
$ cat unimeet.json
{
  "status": "shipped",
  "stack": ["React", "Node", "MongoDB"],
  "highlight": "<one-line result>"
}
```

  - Types in quickly (about 400 ms), mono, `--surface` background, thin border.
  - Keyboard: opens on focus. Mobile: opens on tap.
  - Content comes from `/data/projects.ts` (placeholders, replace with real details).
- Rows reveal on scroll (fade + 16px slide-up); the node fills with `--accent` as it enters.

### 5.4 Skills

Label column in mono, items inline, no boxes:

```
languages   C++  Python  JavaScript  Java  SQL
web         React  Node.js  Express  MongoDB  MySQL  Tailwind
ml / ai     TensorFlow  OpenCV  scikit-learn  Pandas
tools       Git  GitHub  Postman  Linux
```

Hover: item underlines in `--accent`. (Adjust items to match the resume.)

### 5.5 Stats

- GitHub: contribution heatmap, contributions in the last year, current streak.
- LeetCode: submission heatmap, solved counts (Easy / Medium / Hard), streak.
- Mono labels, shared teal scale; skeleton shimmer while loading; numbers count up once on reveal.

### 5.6 Achievements / Certifications

Simple rows (date, title, issuer) with a small icon:
- 2nd place, Unstop hackathon
- MongoDB Associate Developer certification
- (Add more; optional credential links ↗)

### 5.7 Contact

One line of text, email link, GitHub, LinkedIn, LeetCode, resume. Footer sign-off in mono, e.g. `exit 0`, plus © year.

## 6. Command palette (signature touch)

- Opens with **Ctrl/Cmd + K** or the `⌘K` button in the top bar; `Esc` closes. Built with `cmdk`.
- Styled like the rest of the site: mono, `--surface`, thin border, centred, backdrop dim.
- Commands:
  - **Go to:** hero, activity, projects, stack, stats, achievements, contact
  - **Open:** resume, GitHub, LinkedIn, LeetCode
  - **Actions:** toggle theme, copy email
  - **Projects:** each project name jumps to its row
  - **Fun:** `sudo hire sarvani` → shows `permission granted` and scrolls to Contact; `help`; `whoami`
- Fuzzy search, keyboard up/down/enter, remembers nothing, works on mobile via the button.
- Accessible: focus trap, `aria` roles from `cmdk`, visible focus ring.

## 7. Live data sources

**GitHub** (username `SarvaniVadavalli`)
- Events: `GET https://api.github.com/users/{user}/events/public` (filter `PushEvent`, `PullRequestEvent`, `CreateEvent`).
- Heatmap: GitHub **GraphQL** `contributionsCollection.contributionCalendar` (token required).
- Server-side route handler `/api/github` using `GITHUB_TOKEN` from `.env.local`; revalidate every 300 s.

**LeetCode** (username `<LEETCODE_USERNAME>`)
- Unofficial GraphQL `https://leetcode.com/graphql`: `recentAcSubmissionList`, `matchedUser { submitStats }`, `userProfileCalendar`.
- Unofficial, so it can break or rate limit: call server-side in `/api/leetcode`, cache 10 min, and keep a static fallback `/data/leetcode-snapshot.json`.

Rules: secrets never reach the browser; API failure never breaks the page.

## 8. Motion system (medium)

| Moment | Effect | Timing |
|--------|--------|--------|
| Hero load | Prompt types, content fades up in stagger | 700 ms + 100 ms stagger |
| Scroll reveal | Fade + 16px slide-up, once | 500 ms, `cubic-bezier(.2,.7,.2,1)` |
| Live log entry | Type-in message, row slides down | 300 ms |
| Project hover | Terminal panel expands, text types in | 400 ms |
| Stats | Count-up numbers, heatmap cells fade in by column | 600 ms |
| Link hover | Underline draws from left | 200 ms |
| Theme toggle | Crossfade | 300 ms |
| Palette open | Fade + scale 0.98 → 1 | 150 ms |

Rules: animate `transform` and `opacity` only (plus the theme crossfade); use `whileInView` once; respect `prefers-reduced-motion` (no typing, no slide, content just appears); no continuous background animation.

## 9. Tech stack

- Next.js (App Router), TypeScript, Tailwind CSS
- Framer Motion (reveals, typing sequences)
- `next-themes`, `cmdk`, Lucide icons, `geist` fonts
- Route handlers `/api/github` and `/api/leetcode`
- Deploy on Vercel

## 10. File structure

```
/app
  layout.tsx            fonts, theme provider, top bar
  page.tsx              composes sections
  /api/github/route.ts
  /api/leetcode/route.ts
/components
  TopBar.tsx  ThemeToggle.tsx  CommandPalette.tsx
  Hero.tsx  TypedPrompt.tsx
  LiveLog.tsx
  ProjectRow.tsx  ProjectOutput.tsx
  Skills.tsx  Heatmap.tsx  Stats.tsx
  Achievements.tsx  Contact.tsx
/lib
  github.ts  leetcode.ts  time.ts
/data
  profile.ts  projects.ts  achievements.ts  leetcode-snapshot.json
/styles/tokens.css
```

All personal content lives in `/data/*.ts` so it can be edited without touching components.

## 11. Content (from resume)

- Name: Sarvani Vadavalli
- Education: B.Tech CSE, SRM University AP (Amaravati), Aug 2024 to May 2028, CGPA 9.11
- Location: Hyderabad
- Projects: UniMeet, Deepfake Image Detection, Hospital Management System
- Achievements: 2nd place at an Unstop hackathon; MongoDB Associate Developer certified
- Practice: LeetCode via Striver's A2Z sheet
- **TODO (placeholders until filled):** LeetCode username, LinkedIn URL, email, project links and one-line results, photo, "currently building" line

## 12. Quality bar

- Lighthouse: Performance ≥ 90, Accessibility ≥ 95
- AA contrast in both themes
- Fully keyboard navigable; visible focus ring in `--accent`
- Usable at 360px width
- No layout shift or theme flash on load
- Content readable without animations

## 13. Build phases

1. Tokens, fonts, theme provider (fade toggle), layout shell, top bar
2. Hero + About with typed prompt
3. Projects timeline + hover output, Skills, Achievements, Contact
4. API routes, Live Log, Stats heatmaps
5. Command palette and fun commands
6. Motion polish, responsive, a11y, performance, deploy

## 14. Out of scope

Blog, CMS, 3D, particle or grid backgrounds, boot sequence, card grids, git-branch line.
