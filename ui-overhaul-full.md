# Interview Standard — Complete Front-End UI Overhaul

This is a full visual redesign of every page in the app. The current UI looks like an early prototype built with default Tailwind classes. It needs to look like a premium, polished product that finance professionals would pay for — think Bloomberg Terminal meets Stripe Dashboard meets a top-tier consultancy's internal tools.

## DESIGN DIRECTION

**Aesthetic:** Refined corporate finance. Not playful, not brutalist, not startup-y. Think: a private equity firm's internal deal platform, or the interface a Goldman VP would use daily. Clean, information-dense where needed, generous whitespace where appropriate. Every pixel should feel intentional.

**What to KEEP:**
- The colour palette: deep navy (#1A2F45), steel blue (#5B7A9C), off-white background (#F4F6F9), white cards, slate text. These colours are correct for the product.
- The fonts: Plus Jakarta Sans (body) and Outfit (headings). These are good choices.
- The dark theme on session pages (interview/mock sessions stay dark).
- All functionality, routing, state management, API calls. Do NOT change any logic.

**What to REMOVE:**
- The "pop shadow" (box-shadow: 4px 4px 0px 0px #0F172A) on every card. This looks childish for a finance product. Replace with subtle, refined shadows.
- The thick 2px borders on every card. Replace with 1px borders or no borders with shadow separation.
- The dot-pattern background. Remove it entirely. Use clean solid backgrounds.
- The btn-pop bouncy hover animation. Replace with subtle, professional transitions.
- Any element that looks like it belongs on a student project rather than a professional tool.

**What to ADD:**
- Subtle depth through layered shadows (not flat, not pop-art).
- Micro-interactions that feel premium (smooth transitions, gentle fades, not bounces).
- Better information hierarchy through typography weight and spacing, not borders and boxes.
- Consistent spacing rhythm (use 4px/8px/12px/16px/24px/32px/48px scale strictly).

## DO NOT:
- Add any images, illustrations, stock photos, or AI-generated graphics anywhere.
- Add gradients to buttons or cards (flat or near-flat only).
- Use neon colours, bright greens, bright blues, or any colour outside the existing palette.
- Change any application logic, API calls, routing, state management, or data flow.
- Change the session pages' dark theme (interview and mock sessions stay dark).
- Remove any functionality or features.

---

## PHASE 1: Design System Foundation

### globals.css

Remove the dot-pattern class entirely.
Remove the .panel class (pop shadow cards).
Remove the btn-pop hover/active transforms (bouncy animation).

Replace with refined equivalents:

```css
/* Cards — clean, layered shadow, no hard borders */
.card-elevated {
  background: #ffffff;
  border: 1px solid rgba(209, 217, 227, 0.6);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03);
}

.card-elevated:hover {
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06), 0 8px 24px rgba(15, 23, 42, 0.05);
  border-color: rgba(209, 217, 227, 0.8);
}

/* Interactive elements — smooth, not bouncy */
.interactive {
  transition: all 0.15s ease;
}

.interactive:hover {
  transform: translateY(-1px);
}

.interactive:active {
  transform: translateY(0);
}
```

Keep the scrollbar styles, selection colour, recording-ring, video.mirrored, content-memo classes, and transcript-filler-mark. Only remove what is explicitly listed above.

### tailwind.config.ts

Update the boxShadow section:

```
boxShadow: {
  'card': '0 1px 3px rgba(15,23,42,0.04), 0 4px 12px rgba(15,23,42,0.03)',
  'card-hover': '0 2px 8px rgba(15,23,42,0.06), 0 8px 24px rgba(15,23,42,0.05)',
  'card-lg': '0 4px 16px rgba(15,23,42,0.06), 0 12px 32px rgba(15,23,42,0.04)',
  'input': '0 1px 2px rgba(15,23,42,0.04)',
  'input-focus': '0 0 0 3px rgba(91,122,156,0.12)',
  'soft': '0 1px 3px rgba(15,23,42,0.04)',
},
```

Remove: pop, pop-hover, pop-active, pop-accent, pop-steel. These are the hard offset shadows that make everything look like a student project.

Update the animation section: keep all existing animations but remove the wiggle animation (it is childish). Keep fade-in, slide-up, pop-in, bounce-in, float, pulse-slow, recording-pulse.

---

## PHASE 2: Component Updates

### components/AppPageShell.tsx

Remove the dot-pattern background div entirely. The {withPattern && ...} block should be deleted. The withPattern prop can remain for backward compat but should do nothing.

Update SectionCard: replace border-2 border-foreground shadow-pop with the new card style:
```
'rounded-xl border border-border/60 bg-card shadow-card'
```

### components/Navbar.tsx

The navbar should feel like a premium app header:
- Remove any btn-pop or shadow-pop classes from nav links and buttons.
- Active nav link: bg-accent text-white rounded-lg (not rounded-full). No shadow-pop-active.
- Inactive nav link: text-foreground/60 hover:text-foreground hover:bg-muted/60 rounded-lg.
- Sign In button: bg-accent text-white rounded-lg px-4 py-2 text-sm font-semibold hover:bg-accent/90. No border, no pop shadow.
- Sign Out button: border border-border bg-white text-foreground/70 rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-muted/40. No pop shadow.
- Mobile hamburger: rounded-lg border border-border bg-card p-2 text-foreground. No pop shadow.
- Mobile dropdown: border-t border-border bg-card (not bg-background). Smooth slide-down.

### components/BrandLogo.tsx

Remove the border-foreground/40 on the logo square. Use border-accent/20 instead for subtlety. The diagonal slash design is fine.

### components/LandingFeatureCards.tsx

Complete restyle of the feature cards:
- Remove the variantFrame, variantCardAccent, VariantMotif systems. These add visual noise without value.
- Each card should be: rounded-xl border border-border/60 bg-card p-5 shadow-card, hover:shadow-card-hover hover:border-border transition-all duration-200.
- Icon container: h-10 w-10 rounded-lg bg-accent/5 flex items-center justify-center. Icon: h-5 w-5 text-accent.
- Title: text-sm font-semibold text-foreground.
- Body: text-xs text-muted-fg leading-relaxed mt-1.5.
- Remove the decorative bottom gradient line (the span at the bottom of each card).
- No min-height constraint. Let content determine height.

### components/ScoreRing.tsx

Keep the SVG ring design (it is good). Remove any pop shadow wrapper around it. Ensure the entrance animation still works (animated fill from 0 to final value).

### components/CountdownTimer.tsx

If it has any pop shadow or thick border wrapper, remove those. The timer should float cleanly on the dark session background.

---

## PHASE 3: Page-by-Page Updates

### Landing Page (app/page.tsx)

The landing page should feel like a premium SaaS landing page, not a hackathon project.

- Remove the dot-pattern background.
- Headline: keep "Practice on camera. Get honest feedback." but increase size to text-5xl on desktop, text-3xl on mobile. font-extrabold. max-w-2xl.
- Subtitle: text-base text-muted-fg max-w-lg. Clean, no extra padding.
- CTAs: two buttons side by side.
  - Primary: bg-accent text-white rounded-lg px-8 py-3 text-sm font-semibold hover:bg-accent/90 shadow-card transition-all.
  - Secondary: border border-border bg-card text-foreground rounded-lg px-8 py-3 text-sm font-semibold hover:bg-muted/40 shadow-card transition-all.
  - No ArrowRight icon on the primary button. Clean text only.
- Feature cards: use the updated LandingFeatureCards component.
- Interview type pills at the bottom: remove the rounded-full styling. Use rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:border-accent/30 hover:bg-accent/5 transition-all. No border-l colour coding.
- Bottom tagline: keep "Video-first · Eye tracking · AI scoring · 150+ questions" in text-xs text-muted-fg.

### Interview Setup (app/interview/page.tsx)

- Remove btn-pop and shadow-pop from type cards.
- Type cards: rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover hover:border-accent/20 transition-all cursor-pointer.
- The icon container inside each card: h-10 w-10 rounded-lg bg-accent/8 flex items-center justify-center.
- Category pills: rounded-lg border border-border bg-card px-3 py-2 text-sm hover:border-accent/30 hover:bg-accent/5. Active: bg-accent text-white border-accent.
- Firm pills: same styling as category pills.
- Start button: bg-accent text-white rounded-lg px-8 py-3 text-sm font-semibold w-full sm:w-auto hover:bg-accent/90 shadow-card. No pop shadow.
- Back button: no changes needed (already clean).

### Mock Setup (app/mock/page.tsx)

Same treatment as interview setup. Remove all pop shadows and thick borders. Use the card-elevated style.

### Feedback Page (app/feedback/page.tsx)

This is the most information-dense page. It needs the most careful treatment.

- Remove border-2 border-foreground shadow-pop from every section card. Replace with rounded-xl border border-border/60 bg-card shadow-card p-5 sm:p-6.
- Score rings section: keep score rings as-is (they are the one visual element that works). Remove any pop-shadow wrapper.
- Strengths/improvements section: replace border-2 border-foreground with border border-border/60. The green/amber left-border accent for each bullet is good, keep it.
- Model answer section: replace border-2 border-foreground with border border-border/60.
- Key points checklist: keep the current design, just swap border-2 for border.
- Filler words, WPM, eye contact cards: replace pop shadow cards with shadow-card.
- Retry/Next Question buttons: bg-accent text-white rounded-lg px-6 py-2.5 text-sm font-semibold. No pop shadow.
- The timeline feedback section: clean cards with border border-border/60.

### Dashboard (app/dashboard/page.tsx)

- Stat cards: rounded-xl border border-border/60 bg-card p-4 shadow-card. No pop shadow, no thick borders.
- Score trend chart container: same card styling.
- Streak banner: keep but update styling to match. No pop shadow.
- Session history rows: rounded-lg border border-border/40 bg-card px-4 py-3. No heavy borders.

### Drill Page (app/drill/page.tsx)

Same treatment. Remove pop shadows, use card-elevated style.

### CV Page (app/cv/page.tsx)

- Upload area: rounded-xl border-2 border-dashed border-border bg-card/50 p-8 text-center. The dashed border for upload zones is standard and correct. No pop shadow.
- After upload, the screening memo panel: replace border-2 border-foreground shadow-pop with rounded-xl border border-border/60 bg-card shadow-card.
- Role memo tabs: rounded-lg bg-muted/40 p-1 for the tab container. Active tab: bg-card shadow-sm rounded-md. Inactive: text-muted-fg hover:text-foreground.
- All callout boxes (neutral, positive, caution): remove thick borders, use border border-border/60 with a subtle left-border accent (2px, coloured) instead.

### CV Practice (app/cv/practice/page.tsx)

Same card styling updates. Remove pop shadows.

### Auth Pages (app/auth/login/page.tsx, app/auth/signup/page.tsx)

- Auth card: rounded-xl border border-border/60 bg-card shadow-card-lg p-8 max-w-sm mx-auto.
- OAuth buttons: rounded-lg border border-border bg-card px-6 py-3 text-sm font-medium hover:bg-muted/40 w-full. Icon on the left, text centred.
- No pop shadows.

### Mock Results (app/mock/results/page.tsx)

- Question accordion cards: rounded-xl border border-border/60 bg-card shadow-card. No pop shadow.
- Score display: keep but remove pop shadow wrappers.

---

## PHASE 4: Global Search and Replace

After updating individual files, do a global search to catch anything missed:

1. Search the entire codebase for "shadow-pop" — replace every occurrence:
   - shadow-pop → shadow-card
   - shadow-pop-hover → shadow-card-hover
   - shadow-pop-active → (remove, use nothing or shadow-sm)
   - shadow-pop-accent → shadow-card
   - shadow-pop-steel → shadow-card
   - shadow-soft → shadow-card

2. Search for "border-2 border-foreground" — replace with "border border-border/60" everywhere EXCEPT inside the session pages (interview/session, mock/session) which use the dark theme.

3. Search for "btn-pop" — replace with "interactive" (the new transition class) or remove entirely if the element does not need a hover effect.

4. Search for "dot-pattern" — remove every reference.

5. Search for "rounded-full" on buttons (not badges/pills) — change to "rounded-lg" for a more professional look. Exception: small status dots and avatar circles should stay rounded-full.

---

## PHASE 5: Verify

After all changes:

1. Run npm run build — confirm zero TypeScript errors.
2. Check that the session pages (app/interview/session and app/mock/session) still use the dark theme and are NOT affected by the light-page card changes.
3. Check that the Jarvis orb, recording controls, countdown timer, and eye tracking badge are unchanged.
4. Check that no functionality was lost — all buttons still navigate, all forms still submit, all data still displays.

---

## SUMMARY OF WHAT CHANGES:

Visual changes ONLY. No logic changes.

- Pop shadows → subtle layered shadows
- 2px hard borders → 1px soft borders or borderless with shadow
- Bouncy btn-pop animation → smooth 0.15s ease transitions
- Dot-pattern backgrounds → clean solid backgrounds
- Rounded-full buttons → rounded-lg buttons (except status dots)
- Decorative motifs on feature cards → removed
- Every card, button, and container gets the same refined treatment

The result should look like it was designed by a fintech design team, not generated by an AI or built during a hackathon. Clean, confident, restrained.
