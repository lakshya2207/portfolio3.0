# LakshyaOS: Rules for coding agents

Full spec: `portfolio-os-srs.md`. Read it fully before starting work.

1. Work one phase at a time (see spec section 16). Stop at the end of each phase and report what passed and what did not.
2. The old repos are **reference only**. Do not copy their architecture, auth or hotlinked assets.
   - https://github.com/lakshya2207/Portfoliofrontend
   - https://github.com/lakshya2207/portfoliobackend
3. TypeScript strict mode. No `any` without a comment explaining why.
4. Never invent facts about the owner (jobs, dates, metrics, testimonials). Use clearly marked `TODO_OWNER` placeholders.
5. Never commit secrets. Keep `.env.example` current with names only.
6. **The public portfolio must work when the database, email and every third-party embed are down.**
7. Do not use Microsoft or Apple logos, wallpapers, icons or system sounds. Create an original OS identity inspired by them. Only do so if the user say so.
   - Exception, owner-authorised 2026-12-31 (extended 2027-01-02 to the mobile dock's Start button): the Start button uses the actual Windows logo (`FaWindows` from `react-icons/fa`, in `src/components/os/Taskbar.tsx` and `src/components/os/MobileShell.tsx`). Everything else stays original.
8. Check official docs for the installed version before using an API. Do not rely on memory for Next.js, Tailwind, Better Auth or OpenNext.
9. Every phase ends with `typecheck`, `lint`, `test` and `build` passing.
10. Do not add a Co-Authored-By trailer to any commit message. (Placed here, in the permanent rule list, because the nextjs-agent-rules block below this one is rewritten by `next dev` and silently drops anything added inside it.)

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
