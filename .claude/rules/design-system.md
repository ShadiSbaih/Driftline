# Rules — Design System (`docs/DESIGN.md`)

Canonical visual spec: `docs/DESIGN.md` ("storybook spread on cream parchment"). Apply these rules to every change under `app/`, `components/`, `app/globals.css`, or `tailwind.config.ts`.

1. **Theme & Tailwind v3 tokens:** Keep `ThemeProvider` defaulting to `"light"` (`#fbfaf9` Cream Canvas) with the cohesive warm `.dark` palette preserved in `app/globals.css`. Use semantic/named tokens from `tailwind.config.ts` (`cream-canvas`, `stone-surface`, `sand-surface`, `ink-black`, `heading-charcoal`, `body-brown`, `muted-gray`, `stone-border`, `ember-orange`, `link-blue`, `sky-blue`, `grass-green`, `mint`, `sun-yellow`, `gold`, `honey`, `coral-pink`, `plum-violet`, `alert-red`). Do not upgrade to Tailwind v4 or hardcode unrelated colors (`emerald-*`, `teal-*`, `slate-*`, `green-*`, `yellow-*`, `orange-*`, `blue-*`, `red-*`).
2. **Typography (`Inter` only):** Load `Inter` (`400`, `500`, `600`) via `next/font/google` in `app/layout.tsx` (`--font-inter`). Use weight `500` with tight tracking (`-0.02em` to `-0.031em`) for page/display headings (`text-[44px]`/`text-[68px]`) and card titles (`text-[23px]`, `-0.019em`). Do not introduce extra font packages or gradients on text.
3. **Flat surfaces & inset hairlines:** Define cards with `rounded-card` (`10px`), `bg-card`, and `surface-inset` (`inset 0 0 0 1px #f2f0ed`). Do not use heavy drop shadows (`shadow-md`, `shadow-lg`, `shadow-xl`) or gradients (`bg-gradient-*`); the maximum allowed shadow on floating chrome (dialogs/popovers/menus) is `shadow-subtle-3`.
4. **Strict button & color roles:**
   - Primary CTA: pill (`rounded-full`), `bg-primary` (`#121212` in light mode) with `text-primary-foreground`, no shadows.
   - Secondary CTA: pill (`rounded-full`), `bg-secondary` (Sand `#f6f4ef`).
   - Inline links / demo emphasis: `text-ember-orange` (`#ff3e00`) with underline (`variant="link"` or `.link-ember`) — **never** use `#ff3e00` or `#0086fc` as a filled CTA background.
   - Destructive / error states only: `alert-red` (`#ff2b3a`).
   - Status badges & workflow node handles: flat pills (`rounded-full`) using `mint` (`COMPLETED`/`PUBLISHED`), `sky-blue` (`RUNNING`/`BROWSER_INSTANCE`), `honey` (`DRAFT`/`PENDING`/`STRING`), `coral-pink` (`SELECT`), `plum-violet` (`CREDENTIAL`), and `alert-red` (`FAILED`).
5. **Illustrations:** Reuse flat SVG components from `components/StorybookAccents.tsx` (`AuthClusterLeft`, `AuthClusterRight`, `EmptyStateArt`) on auth and empty-state screens with thin `#343433` strokes and palette fills only.
6. **UI review check:** Before finishing any UI edit, grep `app/` and `components/` to ensure no legacy `emerald|teal|green-|bg-gradient|yellow-|amber-|slate-|orange-|blue-|red-|shadow-md|shadow-lg` classes were reintroduced, and run `npm run typecheck`, `npm run lint`, and `npm run build`.
