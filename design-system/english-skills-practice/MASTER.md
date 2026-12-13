# Design System: English Skills Practice (MASTER)

Global source of truth for every screen in `skills-practice-mockup`. Read this before changing any UI.
Page overrides, if ever needed, go in `pages/<screen>.md` and win over this file. Do not regenerate it; edit it.

- **Direction:** "Pocket Dictionary" (chosen 2026-12-10), **rebound in NCF green cloth on 2026-12-11** at the user's request ("the NCF color is green; the current UI looks plain"). Practice items are set as dictionary entries; the four skills are the dictionary's thumb-index tabs; the app bar is the green cloth binding with a gold headband.
- **Mode:** operate. Student screens first, admin screens second. Light mode only.
- **Never gamified:** no points, badges, streaks, levels, leaderboards, rewards, mascots.
- **Implementation:** tokens and components live in `css/app.css` (`:root` block). Change values there, not inline.

## Sources (ui-ux-pro-max, 2026-12-10)

| Search | Result used | Fit |
|---|---|---|
| `--design-system "education language learning app editorial minimal"` | Style: **Minimalism & Swiss** (single accent, no shadows, clear type hierarchy, 200-250 ms hover) | Used |
| same | Palette (indigo + green), fonts (Baloo 2 + Comic Neue), landing pattern (hero + testimonials) | **Rejected:** children's fonts, generic indigo, a landing page is not an app screen |
| `"editorial serif reference academic" --domain typography` | **Academic/Research:** serif headings + Atkinson Hyperlegible body | Used (Source Serif 4 kept as the serif, already in use) |
| `"bottom navigation mobile" --domain ux` | Predictable back; sticky nav must not cover content; mobile-first | Used |

## Principles
1. Mobile-first. Design at 360-390 px, then widen. No horizontal scroll except inside data tables.
2. Navigation is a **bottom tab bar** on every width (no sidebar, no top nav links). At most 5 tabs.
3. **Brand color: NCF forest green** `#0B4A24` (measured from the NCF logo, #06421A, lifted slightly for screens). **NCF gold** `#E0B84A` appears only as the headband under the app bar, the Validated seal, the Practice-next marker and the active thumb tab edge. Bright green (`--ok`), red and amber are status colors only, always with an icon or word.
4. SVG line icons only (24 px grid, 1.8 stroke, `currentColor`). No emoji, no icon fonts.
5. Elevation by soft shadows (`--shadow-1` resting, `--shadow-2` lifted) on cards, skill rows, options and tiles; ledgers and tables keep rules. Green bars carry a faint woven texture (`--texture`), like book cloth.
6. Content is the sample content of the concept note (CCS words, vocabulary, sentences, Career English). No placeholder lorem ipsum.

## Color tokens

| Token | Value | Job |
|---|---|---|
| `--paper` | `#F3F5F0` | page ground (faint green-grey) |
| `--leaf` | `#FFFFFF` | cards, inputs, tables, bottom bar |
| `--ink` | `#16181C` | text, thumb tabs, top rules of ledgers and tables |
| `--muted` | `#55605A` | secondary text (6.0:1 on paper) |
| `--rule` / `--rule-2` / `--rule-soft` | `#D8DDD7` / `#B5BFB7` / `#EBEFEA` | hairlines, input borders, tracks |
| `--cloth` (**brand**) | `#0B4A24` | app bar, hero, primary buttons, mic, active tab, links, focus ring, sense number (white on it 10.4:1) |
| `--cloth-2` | `#06381A` | pressed state, toast |
| `--cloth-3` | `#13613A` | hover of primary, mic highlight, thumb-tab hover |
| `--cloth-ink` | `#BFD8C7` | secondary text on green (6.9:1) |
| `--cloth-wash` | `#E6F0E9` | selected backgrounds, focus halo, mic halo |
| `--gold` / `--gold-ink` | `#E0B84A` / `#7A5B00` | headband rule, thumb edge / seal and marker icons on white (6.3:1) |
| `--ok` / `--ok-wash` | `#1C7A43` / `#E2F3E7` | right answers only (brighter than the brand green; 4.9:1 on paper) |
| `--bad` / `--bad-wash` | `#C2352B` / `#F8E6E4` | wrong answers, recording, destructive only |
| `--warn` / `--warn-wash` | `#8A5A00` / `#F5EDDB` | pending sync, needs validation |

Removed: gilt `#C9A227` (a second accent). Its jobs moved to white-on-ink (thumb letters) and navy (seal, sense number, counts).

## Typography
- **Serif (display):** Source Serif 4, 600/700, italic 500. Headwords, screen titles, section heads, figures, passages.
- **Sans (UI):** Atkinson Hyperlegible Next, 400/500/700. Everything else. Base 16 px, line-height 1.5.
- Scale: headword `clamp(40px, 10cqi, 58px)` · screen title (h1) `clamp(30px, 8cqi, 44px)` · app-bar title 19 px serif · section head 18-20 px serif · body 16 · small 14 · tiny 12.5 (minimum).
- Figures: tabular, right-aligned in tables and score rows.

## Spacing, shape
- Spacing scale (4 px base): 4, 8, 12, 16, 20, 24, 32, 48. Screen padding 20 px mobile, 32 px from 880 px.
- Radius: 6 px controls, 12 px cards, 999 px tab-bar pill. Thumb tabs: 10 px on the outer corners only.
- Touch targets ≥ 44 × 44 px; bottom tabs 56 px tall.

## Components
- **App bar (cloth binding):** navy band, 60 px, serif title, back button left, status chips right; 3 px `--cloth-2` headband at the bottom edge. From 880 px: brand on the left, user and sign-out on the right, no links.
- **Bottom tab bar:** white, 1 px top rule, safe-area padding. Active tab: solid navy pill behind the icon, white icon, navy bold label. Badge count (validation queue) as a navy pill. From 880 px it stays at the bottom, centered, tabs max 168 px wide.
- **Thumb-index tabs:** vertical ink tabs on the right edge, white letters; active tab navy and wider.
- **Contents list (home):** ruled list under a 2 px ink rule; each row has an ink index tab with a white serif initial, serif skill name, muted description, chevron.
- **Entry:** meta row (topic, Career English, Validated seal) → headword with muted syllable dots → respelling + italic part of speech → navy sense number "1" + definition.
- **Ledger (figures):** 2 px ink top rule; cells separated by 1 px rules in a grid (2 columns on mobile); serif figure 34 px, label below.
- **Cards:** leaf, 1 px rule, 12 px radius, 20 px padding; tappable cards turn the border navy on hover and press to 0.99.
- **Buttons:** primary navy solid; secondary white with `--rule-2` border; ghost navy underlined; danger red text. 46 px tall (38 px small).
- **Mic:** 96 px navy circle with an 8 px `--cloth-wash` halo; recording turns red with a pulsing ring.
- **Fixed 0-100 scale:** one track for every score with ticks at 0 / 50 / 80 clear / 100.
- **Status:** text-colored chips (ok/bad) without fill; pending and needs-validation as amber chips.

## Motion
Ease `cubic-bezier(.16,1,.3,1)`. Hover 200 ms; screen rise 350 ms; result words stagger; wrong answer shakes once; mic pulse while recording; bars grow. All motion off with the Motion setting or `prefers-reduced-motion`.

## Final check (avoid-ai-design, 2026-12-10)
- Scanner (`detect.mjs`): 0 findings across css, index.html, js.
- Judgment calls kept on purpose: navy app bar (the brief's cloth binding; the page ground is paper, not navy, so SD9 does not apply); hairline rules and ink top rules (a dictionary is a printed reference, so the rules follow the subject, and radius stays 6/12 px, so this is not SD3 broadsheet cosplay); neutrals stay neutral and green/red/amber carry separate status jobs (not C10).

## Anti-patterns (do not use)
Purple/indigo gradients, glassmorphism, glow, drop shadows on cards, side-stripe accent borders, emoji icons, decorative numbering, all-caps mono labels, a second accent color, game mechanics or celebratory rewards beyond the single end-of-activity effect already in the mockup.

## Pre-delivery checklist
- [x] Text contrast ≥ 4.5:1 (measured: muted/paper 6.2, cloth-ink/navy 8.7, white/navy 13.4, ok 4.9, bad 5.1, warn/wash 5.1)
- [ ] Visible focus ring (2 px navy) on every control
- [ ] Touch targets ≥ 44 px; bottom tabs do not cover content
- [ ] No horizontal scroll at 360 px (tables scroll inside their wrapper)
- [ ] Reduced motion respected
- [ ] Checked at 390 px (Android app) and 1280 px (web)

## Added components (2026-12-11, panel round 2)
- **Practice next card**: `.card.tap.nextcard`, cloth-wash background (`--cloth-wash`) with a #BFC7DE border, target icon + "Practice next" eyebrow in navy, serif skill name, muted topic, one muted reason line. No numbers or scores are shown (mastery estimates stay internal).
- **Grammar check card**: `.card.gcheck`, warn-wash background with a #E0CC9A border; each finding is one line: message, struck-through wrong text in `--bad`, arrow, bold fix. Footnote: the answer key decides right or wrong.
- No colored side stripes (avoid-ai-design K4); tint and border only.

## NCF green layer (2026-12-11)
Sources (ui-ux-pro-max): `--design-system "education language learning mobile app friendly modern" --motion 5` returned Claymorphism, indigo, Baloo 2 + Comic Neue (**rejected again**: children's style). Used from it: soft press feedback, staggered list entrance, rounder corners. `"micro-interaction press feedback transition" --domain ux`: active states, success/error feedback, haptics for confirmations only (all used).
- **Shape:** controls 10-12 px, cards 16 px, hero 20 px, chips fully rounded.
- **Home hero:** green cloth panel (texture + a faint gold glow top-right + a large faint serif "Aa"), greeting and title in white, the Practice-next card as a white card inside it.
- **Skill rows:** white cards; the thumb-index tab is a green cloth tab on the card's left edge; chevron nudges right on hover.
- **Primary button:** green with a soft top highlight and a green shadow; hover `--cloth-3`; press scales to .97.
- **Motion (off with the Motion switch and with prefers-reduced-motion):** screen parts rise in order when a screen opens (not on re-renders: `body.settle`); touch ripple on buttons, cards, options, tiles and tabs; the active tab pill eases in; the mic breathes while idle and rings red while listening; Android vibrates briefly when an answer is checked (12 ms right, short double wrong).
- **App icon:** white serif "Aa" on NCF green with a gold underline; theme color `#0B4A24`.
- **Sound (2026-12-11):** synthesized Web Audio cues only (no files): right = soft rising two notes, wrong = low gentle two notes, mic on/off = short up/down blip, activity finished = calm three-note chord, tap = very light tick, clear = brighter three-note chime for a speaking attempt scoring 90+ (not counted or stored). Never over the model voice or while the mic listens. Settings > Sounds. No celebration jingles, no background music.
