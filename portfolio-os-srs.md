# LakshyaOS: Portfolio SRS and Execution Plan

**Owner:** Lakshya Sharma · **Date:** 29 December 2026 · **Version:** 1.0
**For:** coding agents working in VS Code. "LakshyaOS" is a working name.

---

## 0. Rules for coding agents (read first)

1. Work one phase at a time (section 16). Stop at the end of each phase and report what passed and what did not.
2. The old repos are **reference only**. Do not copy their architecture, auth or hotlinked assets.
   - https://github.com/lakshya2207/Portfoliofrontend
   - https://github.com/lakshya2207/portfoliobackend
3. TypeScript strict mode. No `any` without a comment explaining why.
4. Never invent facts about the owner (jobs, dates, metrics, testimonials). Use clearly marked `TODO_OWNER` placeholders.
5. Never commit secrets. Keep `.env.example` current with names only.
6. **The public portfolio must work when the database, email and every third-party embed are down.**
7. Do not use Microsoft or Apple logos, wallpapers, icons or system sounds. Create an original OS identity inspired by them.
8. Check official docs for the installed version before using an API. Do not rely on memory for Next.js, Tailwind, Better Auth or OpenNext.
9. Every phase ends with `typecheck`, `lint`, `test` and `build` passing.
10. Copy this section into `AGENTS.md` at the repo root in Phase 0.

---

## 1. Product

### 1.1 Goal
A personal portfolio that behaves like a desktop computer and presents two sides of one person:

- **Work:** developer profile for recruiters and hiring managers.
- **Creator:** music, sketches, reels and collaborations.

### 1.2 Users
| User | Wants | Must be able to |
|---|---|---|
| Recruiter | Fast facts | Reach resume, projects and contact in under 30 seconds without learning the OS |
| Collaborator | See creative work | Browse it and propose a reel, jam or sketch |
| Visitor | Have fun | Explore, play music, leave a postcard |
| Owner | Control | Approve postcards, read requests, update content |

### 1.3 Success criteria
- Resume reachable in 1 click from the lock screen.
- Core content visible with JavaScript disabled at `/resume`.
- Usable on a 360 px wide phone.
- No blank screen or blocked entry when any backend service fails.

### 1.4 Not in version 1
Visitor accounts, live cursors or chat, payments, AI assistant, 3D scenes, a general CMS, real code execution in the terminal.

---

## 2. What the old project teaches

These come from reading the code. The reliability causes are likely explanations, not confirmed against the live site.

| Finding in old code | Effect | Requirement for the new build |
|---|---|---|
| Lock screen waits for a `POST` of the visitor's name before letting them in | Backend failure locks visitors out | Entry never depends on a network call. No name required |
| `intro.name` and `intro.github` are read while `intro` may still be `null` | Clicking early can crash the screen | Content is bundled at build time |
| Mongoose connects at module load on serverless | Slow or failed cold requests | HTTP-based database driver, used only for dynamic features |
| Sessions use the default in-memory store on serverless | Admin login can drop at random | Sessions stored in the database |
| Skills stored as a string and repaired with regex before `JSON.parse` | Fragile rendering | Typed content files validated by schema |
| Window state is three hand-written booleans per action | Every new app needs edits everywhere | App registry plus one window store |
| Start button reloads the page | Loses open windows | Real Start menu |

### 2.1 Security: fix in the OLD deployment now
- `GET /api/getNames` needs no login, so anyone can list the names visitors typed. Remove the route or take the backend offline.
- Admin passwords are stored and compared as plain text. Do not reuse that password anywhere. Change it wherever it is reused.
- The session secret is the literal string `secret`.
- A Cloudinary API key is written in `routes/projects.js` (the secret is read from the environment). Rotating the pair is still a sensible precaution.

---

## 3. Technology

Versions below were checked on the npm registry on 29 December 2026. Use the newest compatible patch and commit the lockfile.

| Area | Choice | Version | Why |
|---|---|---|---|
| Framework | Next.js App Router | 16.5.x | Static pages plus small server features in one repo |
| UI | React | 19.3.x | |
| Language | TypeScript | Keep what `create-next-app` installs | Do not force the newest major; tooling support may lag |
| Styling | Tailwind CSS | 4.3.x | CSS variables for OS themes |
| Animation | Motion | 15.x | Window and card flip animation |
| Window drag/resize | react-rnd | 10.5.x | Verify it works with React 19 in Phase 1; else write a pointer-events hook |
| State | Zustand | 5.x | Window manager and settings. Redux not needed |
| Validation | Zod | 4.x | Content files and all input |
| Drawing | perfect-freehand | 1.2.x | Smooth strokes rendered as SVG |
| Database | Neon Postgres + `@neondatabase/serverless` | 1.2.x | Wakes automatically after idling |
| ORM | Drizzle ORM + drizzle-kit | 0.45.x / 0.31.x | |
| Admin auth | Better Auth, Google OAuth | 1.7.x | No passwords to store |
| Spam check | Cloudflare Turnstile | | |
| Email | Resend | 6.x | Owner notifications |
| Hosting | Cloudflare Workers via `@opennextjs/cloudflare` | 1.21.x | Free tier allows this use |
| Tests | Vitest, Playwright, `@axe-core/playwright` | 5.x, 1.66.x, 4.x | |
| Package manager | pnpm | 12.x | |
| Node | 22 LTS | | |

### 3.1 Hosting notes
- Vercel's free Hobby plan is for non-commercial use only. This site advertises paid sketch work, so use Cloudflare, or pay for Vercel Pro if you prefer zero setup.
- The Workers free plan limits CPU time per request. Prerender every public page. Verify a real deployment in Phase 0, not at the end.
- Avoid `proxy.ts`/middleware: Node middleware support on the Cloudflare adapter is experimental. Check auth inside admin layouts, server actions and route handlers.
- Fallback if Workers causes trouble: Vercel Pro (simplest) or Netlify free (credit limit pauses the site when used up).
- Recheck all free-tier terms before launch.

---

## 4. Architecture

```
Browser
 ├─ Static pages + content (no DB needed): desktop, /resume, /projects
 ├─ Client: window manager, apps, music player, drawing canvas
 └─ Dynamic (fails softly):
      postcards ──┐
      collab form ┼─> Server actions / route handlers ─> Neon
      admin ──────┘                                   └> Resend
```

### 4.1 Folder structure
```
src/
  app/
    (os)/page.tsx                 # lock screen + desktop
    (os)/app/[id]/page.tsx        # deep link /app/<id> opens that app
    resume/page.tsx               # plain, server-rendered
    projects/[slug]/page.tsx      # plain, shareable, SEO
    admin/(protected)/...
    api/auth/[...all]/route.ts
  components/os/                  # Desktop, Window, Taskbar, StartMenu, Dock,
                                  # LockScreen, Notifications, Widgets, MobileShell
  components/apps/<app-id>/
  content/                        # typed data, edited by the owner
    profile.ts projects.ts experience.ts skills.ts
    music.ts sketches.ts reels.ts
  lib/os/  registry.ts window-store.ts settings-store.ts
  lib/postcards/  schema.ts render.ts actions.ts
  lib/db/  schema.ts client.ts
public/  audio/ sketches/ projects/ icons/ wallpapers/ resume.pdf
tests/   unit/ e2e/
```

### 4.2 App registry (single source of truth)
```ts
type Profile = 'work' | 'creator';

interface AppDefinition {
  id: string;                      // also the URL slug
  title: string;
  icon: string;
  profiles: Profile[];             // whose desktop shows it
  component: () => Promise<{ default: React.ComponentType<AppProps> }>;
  defaultSize: { width: number; height: number };
  minSize: { width: number; height: number };
  singleton: boolean;
}
```
Desktop icons, Start menu, taskbar, deep links, terminal `open` and the mobile home screen all read from this registry. Adding an app must need only a folder and one entry.

---

## 5. Experience and design

### 5.1 First visit
1. Short boot animation (max 1.5 s, skippable, shown once per session).
2. Lock screen with two user tiles: **Work** and **Creator**. Also a visible "Just show me the resume" link.
3. Selected desktop loads. A welcome window explains three actions.
4. After about 30 seconds, one dismissible notification: "Leave a postcard".

A deep link such as `/app/projects` skips boot and lock screen.

### 5.2 Desktop
| Element | Work | Creator |
|---|---|---|
| Accent and wallpaper | Calm, professional | Warm, sketch-like |
| Icons | About, Projects, Resume, Code, Contact | Music, Sketchbook, Reels, Paint, Collab |
| Shared | Visitors' Gallery, Browser, Terminal, Files, Settings | Same |
| Widgets | Current focus, resume button | Latest postcards, now playing |

Switching users is instant from the Start menu and keeps music playing.

### 5.3 Themes
Version 1 ships two original styles: **Panes** (bottom taskbar) and **Orchard** (top bar and dock). Theme changes chrome only; apps and behaviour are identical. Build Panes first, add Orchard in Phase 6. Use CSS variables for all colours, radii and shadows. Support light and dark.

### 5.4 Design rules
- Choose an original wallpaper set, ideally the owner's own sketches.
- One UI typeface, one monospace.
- Sounds off by default.
- Respect `prefers-reduced-motion`.

---

## 6. Window manager requirements

| ID | Requirement |
|---|---|
| WM-1 | Open, close, minimise, maximise, restore |
| WM-2 | Drag by title bar, resize from edges, cannot be lost off screen |
| WM-3 | Click brings to front; taskbar shows active state |
| WM-4 | Double-click title bar toggles maximise; desktop icons open on single tap on touch and double-click or Enter with mouse/keyboard |
| WM-5 | New windows cascade |
| WM-6 | Opening a singleton focuses the existing window |
| WM-7 | Focused app updates the URL; browser Back behaves predictably |
| WM-8 | A crash in one app is caught by an error boundary inside its window |
| WM-9 | Apps are lazy-loaded with a skeleton |
| WM-10 | Keyboard: Tab order, Esc closes menus, a shortcut cycles windows, visible focus |

State: `windows: Record<id, {x, y, w, h, z, mode: 'normal'|'min'|'max'}>`, with actions `open, close, focus, minimise, toggleMaximise, move, resize`. Unit test all actions. Persist theme and sound settings in `localStorage`, wrapped in try/catch.

---

## 7. Apps

### 7.1 About
Photo, name, headline, short story, skills, experience, education. Content from `content/`.

### 7.2 Projects
- Categories: **Main**, **Practice**, **Experiments** (keeps the old three groups).
- Card: cover, name, one line, tech tags, Demo, Source.
- Detail: problem, what I built, stack, one hard thing solved, screenshots.
- Hide a button when its link is absent. Each project also has `/projects/[slug]`.

### 7.3 Resume
PDF preview, Download, "Open plain version". `/resume` is fully server-rendered.

### 7.4 Files
Folder tree generated from content: Projects, Sketches, Music, Resume. Opening a file launches the matching app. Read-only.

### 7.5 Code (VS Code style)
- List of public repos chosen by the owner.
- Embed github1s.com or a StackBlitz project. **Verify embedding works before building on it.**
- Always provide "Open in new tab". If the embed fails, show repo description and link.
- Never expose private repos or tokens.

### 7.6 Browser
Tabs for owner links and projects. The search box opens Google in a new tab. Only embed sites known to allow framing; all others show a "Open in new tab" page. Do not build a proxy.

### 7.7 Terminal
Commands: `help, about, projects, open <app>, resume, contact, hire, theme <name>, clear`. Command history and tab completion. Parsed locally; no `eval`.

### 7.8 Music
- **My tracks:** owner's audio files with play, pause, seek, next, volume. One global `<audio>` element so playback survives closing the window.
- **Playlists:** official Spotify embed. Some visitors may only hear previews.
- Never autoplay. Only upload audio the owner has the rights to (his own recordings).

### 7.9 Sketchbook
Grid and full-screen viewer, keyboard and swipe navigation, optimised images, alt text. "Commission something like this" opens Collab with the sketch referenced.

### 7.10 Reels
Thumbnail grid. Load the YouTube or Instagram embed only after a click. Always show a direct link.

### 7.11 Paint
Free doodling using the postcard canvas component. Buttons: Save PNG (local download), Send as postcard.

### 7.12 Contact
Email, GitHub, LinkedIn, Instagram, plus a form that uses the collab pipeline with type `job`. Do not publish a phone number unless the owner asks.

### 7.13 Settings
User (Work/Creator), theme, light/dark, wallpaper, sound, reduced motion.

---

## 8. Visitors' Gallery (essential feature)

### 8.1 Creating a postcard
**Front:** drawing canvas, 3:2 logical size 900×600.
- Tools: pen, eraser, 8 colours plus custom, 3 or more brush sizes, typed text label, a few original stickers.
- Undo, redo, clear (with confirm).
- Mouse, touch and stylus through Pointer Events; `touch-action: none` on the canvas.

**Back:** message (1–240 characters), name (1–40), optional `https` social link.

**Flow:** Draw → Flip → Write → Preview both sides → Send → "Waiting for approval".

Keep an unsent draft in `localStorage`. On failure, keep the draft and offer Retry and Download PNG.

### 8.2 Displaying
- Gallery app: wall of cards, click or Enter flips, newest first, paginated 24 per page.
- Desktop widget: 3 featured or latest cards.
- Notification: one per session, "New postcard from <name>", only for cards newer than the visitor's last visit.
- `/app/gallery` deep link.
- Empty state uses the owner's own first postcard, not fake visitors.

### 8.3 Data format
Store vectors, not uploaded images. This keeps storage small and prevents image uploads.
```ts
type Element =
 | { type: 'stroke'; tool: 'pen'|'eraser'; color: string; size: number;
     points: [number, number, number][] }          // x, y, pressure
 | { type: 'text'; x: number; y: number; value: string; color: string; size: number }
 | { type: 'sticker'; id: StickerId; x: number; y: number; scale: number };
interface Drawing { v: 1; width: 900; height: 600; elements: Element[] }
```
Server limits: 200 KB payload, 500 elements, 2,000 points per stroke, coordinates within bounds, colours matching `#RRGGBB`. Simplify points on the client. Render with SVG created by React; never inject HTML strings. Eraser renders as a mask.

### 8.4 Moderation and abuse
- Every card starts `pending`. Only `approved` cards are publicly readable.
- Turnstile verified on the server, plus a honeypot field.
- Rate limit: 3 submissions per day per salted IP hash, counted in the database.
- Owner gets an email with a link to `/admin`. Actions there: approve, reject, feature, delete.
- Email links must not approve by themselves.
- Show a note: "Your drawing, name, message and link will be public once approved."
- Offer removal on request by email.

---

## 9. Collab with me

Three choices: **Make a reel/content**, **Commission a sketch**, **Jam or hang out**.

| Field | Rule |
|---|---|
| name, email | required |
| type | `reel`, `sketch`, `jam`, `job` |
| idea | required, 20–1000 characters |
| timeline | optional |
| budget range | sketch only, optional |
| reference link | optional, `https` |

Save to the database first, then email the owner. If email fails, the request is still visible in admin. If saving fails, keep the typed text and show a `mailto:` fallback. Protect with Turnstile and rate limiting. For public hang-outs, the owner decides where and whether to meet; publish no address or schedule.

---

## 10. Data and server

> **Amended by the owner:** the database is MongoDB, not Postgres (owner's
> call — no SQL background, already has a Mongo instance to work with). The
> collections below are the Postgres schema translated to documents; verify
> Better Auth's MongoDB adapter against its official docs (AGENTS.md rule 8)
> when Phase 3 actually starts, since it isn't installed yet.

```
postcards: { _id, name, message, link?, drawing (object), status: "pending"|"approved"|"rejected" (default "pending"),
            featured: bool (default false), ip_hash, created_at, reviewed_at? }
  index: { status: 1, created_at: -1 }

collab_requests: { _id, type, name, email, idea, timeline?, budget?, reference?,
            status: "new"|"replied"|"closed", ip_hash, created_at }

+ Better Auth collections (user, session, account, verification) via its MongoDB adapter
```

| Operation | Access |
|---|---|
| `listApprovedPostcards(cursor)` | public, cached, never returns `ip_hash` |
| `submitPostcard(input)` | public, Turnstile, rate limited |
| `submitCollab(input)` | public, Turnstile, rate limited |
| `moderatePostcard(id, action)` | admin |
| `listRequests()`, `updateRequest()` | admin |

Admin = one allow-listed email address. Every admin action re-checks the session on the server.

> **Amended by the owner:** admin sign-in uses Google OAuth, not GitHub OAuth, and the allow-list checks the signed-in Google account's email rather than its numeric ID (owner's call). Google OAuth marks `email_verified` on accounts signed in this way, so this is as trustworthy as the ID check. Verify Better Auth's Google provider against its official docs (AGENTS.md rule 8) when wiring this up, since it isn't installed yet.

### Environment variables
```
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
ADMIN_EMAIL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
RESEND_API_KEY=
OWNER_EMAIL=
IP_HASH_SALT=
```

---

## 11. Mobile
Below 768 px, do not use floating windows. Show a phone-style home screen: app grid, dock of 4, apps open full screen with a back button, notifications as top banners. Touch targets at least 44 px. Drawing must not scroll the page.

## 12. Accessibility
WCAG 2.2 AA target. Windows are labelled dialogs (non-modal). All actions work by keyboard. Contrast checked in every theme. Postcards expose name and message as text. The plain pages are the accessible alternative for anyone who does not want the desktop.

## 13. Performance and SEO
- LCP under 2.5 s on a mid-range phone for `/`; CLS under 0.1.
- Initial JavaScript under 180 KB gzipped. Lazy-load apps, embeds, audio and canvas.
- Lighthouse mobile: Performance 90+ on `/resume`, 80+ on `/`; Accessibility 95+.
- Metadata, Open Graph image, `sitemap.ts`, `robots.ts`, Person JSON-LD.
- Do not depend on runtime image optimisation, which needs extra setup on Cloudflare: pre-size images as WebP/AVIF at build time.
- Keep each static file under the host's per-file limit; compress audio to about 128–192 kbps.

## 14. Security and privacy
- Zod validation on the server for every input.
- Security headers and a Content Security Policy that lists only the embed and Turnstile origins.
- Iframes use `sandbox` with the minimum permissions.
- External links use `rel="noopener noreferrer"`.
- Never log message contents or emails.
- Short privacy note covering what is stored, why, and how to request deletion.
- Do not import the old visitor-name list.

## 15. Testing

**Unit:** window store, content schemas, drawing validation and limits, rate limiter, terminal parser.

**E2E:**
1. Lock screen → Work → open project → open source link.
2. `/resume` with JavaScript disabled.
3. Draw, undo, erase, flip, send; card stays hidden; admin approves; card appears.
4. Non-admin cannot reach admin pages or actions.
5. Database unreachable: desktop, projects and resume still work; gallery shows a friendly retry.
6. Collab submission with email failing still saves.
7. Mobile viewport: navigate and draw.
8. Axe scan on lock screen, desktop, gallery, resume.

Use a test-only Turnstile key and a separate Neon branch.

---

## 16. Execution phases

> **Amended by the owner:** Phase 4 (Creator side) is optional and deferred —
> build it last, after Phase 6, if at all. The run order is 0, 1, 2, 3, 5, 6,
> then 4. Its apps (Music, Sketchbook, Reels, Collab With Me) stay registered
> as hidden placeholders (`hidden: true` in `src/lib/os/registry.ts`) so they
> have no desktop icon, Start-menu entry, or mobile-shell tile until then.

### Phase 0: Foundation and deploy
- Scaffold Next.js, TypeScript, Tailwind, pnpm; add lint, format, Vitest, Playwright, CI, `AGENTS.md`.
- Add the OpenNext Cloudflare adapter and deploy a hello page.

**Done when:** a public URL works and CI is green.

### Phase 1: Desktop shell
- Registry, window store, Window, taskbar, Start menu, lock screen, two users, mobile shell.
- Placeholder apps.

**Done when:** WM-1 to WM-10 pass on desktop and the mobile shell navigates.

### Phase 2: Work content (**launch this first**)
- Content schemas, About, Projects, Resume, Contact links, plain pages, SEO.
- Migrate old project data: export from the MongoDB Atlas collection, convert to `content/projects.ts`, download Cloudinary images into `public/projects`. Owner reviews every entry.

**Done when:** a recruiter can do everything needed. Put it on the real domain.

### Phase 3: Visitors' Gallery
- Canvas, card flip, database, submission, admin, emails, widget, notifications.

**Done when:** E2E 3, 4 and 5 pass.

### Phase 4: Creator side (optional, deferred — see the note above)
- Music, Sketchbook, Reels, Collab with me.

**Done when:** all work with real content and fail softly.

### Phase 5: Extras
- Files, Code, Browser, Terminal, Paint.

**Done when:** every embed has a tested fallback.

### Phase 6: Polish
- Orchard theme, boot animation, sounds, easter eggs, accessibility and performance passes, real-device testing.

**Done when:** section 13 budgets and all E2E tests pass.

### Kickoff prompt for the agent
> Read `portfolio-os-srs.md` fully. Summarise Phase 0 as a task list, list any conflicts with current official docs, then implement Phase 0 only. Do not start the next phase until I approve.

---

## 17. Content the owner must supply

- [ ] Current headline and target job roles
- [ ] Short bio for Work and another for Creator
- [ ] Latest resume PDF
- [ ] Skills, experience, education
- [ ] 3–6 best projects with screenshots and links
- [ ] Recent photo
- [ ] Own music recordings and Spotify playlist links
- [ ] 10–20 sketches, scanned or photographed
- [ ] Reel links
- [ ] Contact email and social handles
- [ ] Commission terms: what you draw, rough price range, turnaround
- [ ] Domain name
- [ ] Accounts: Cloudflare, MongoDB Atlas, Resend, Google OAuth app

## 18. Later ideas
Live visitor cursors, achievements, AI "ask about me" assistant, blog, more themes, postcard drawing replay.
