---
name: Pocket Dictionary
seed: c5a54d6d0b1a4b6f
---
# Design: Pocket Dictionary

Full design system (source of truth): `design-system/english-skills-practice/MASTER.md`. Brand color NCF forest green (since 2026-12-11), with NCF gold only as a thin accent (headband, seal, Practice-next marker).

Practice items are set as dictionary entries; the four skills are the dictionary's thumb-index tabs. Mode: operate (student app first, admin second). Never gamified.

## Color
| Token | Value | Job |
|---|---|---|
| --paper | #F6F6F3 | page ground (bible paper) |
| --leaf | #FFFFFF | cards, inputs, tables |
| --ink | #16181C | text, thumb tabs, table top rules |
| --muted | #565C66 | secondary text |
| --rule / --rule-2 / --rule-soft | #D9DCE1 / #B7BEC8 / #ECEEF1 | hairlines, input borders, tracks |
| --cloth / --cloth-2 / --cloth-3 | #0B4A24 / #06381A / #13613A | app bar (green cloth binding), hero, primary buttons, mic, active tab |
| --gold / --gold-ink | #E0B84A / #7A5B00 | headband rule, seal, Practice-next marker |
| --cloth-wash | #E8EBF3 | selected and info backgrounds |
| --ok / --bad | #2F7A49 / #C2352B | right and wrong only, never buttons |
| --warn | #8A5A00 | pending and sample-data notices |

## Type
- Source Serif 4 (600/700, italic 500): headwords, headings, scores, the corrected sentence.
- Atkinson Hyperlegible Next (400/500/700): everything else.
- Headword clamp(38px, 9cqi, 56px), syllables split by muted middle dots; respelling 17px; part of speech serif italic.
- Figures: tabular, right-aligned in tables, score rows and rankings.

## Components
- Entry: meta row (topic, Career English, Validated seal) → headword → respelling + part of speech → "1" definition.
- Thumb-index tabs: vertical black tabs, white letters, right edge; active = NCF green with a gold edge, wider.
- Fixed 0–100 scale: every score on one track with ticks 0 / 50 / 80 clear / 100.
- Listen and compare: two equal buttons, My recording (device only) and Correct version.
- Rankings (common errors): one shared length scale across lists.
- Radius 6px controls, 12px cards; elevation by border only.

## Motion
Ease cubic-bezier(.16,1,.3,1). Screen rise 350ms; words of a result stagger in; wrong answers shake once; mic pulses red while recording; score bars grow; one confetti burst only when an activity is finished. All motion off with the Motion switch or prefers-reduced-motion.

## Platforms
Web: green top bar with brand and sign-out only; navigation is the bottom tab bar on every width. Android: green binding strip per screen, Android bottom navigation with a tonal active indicator, 44px+ targets, offline downloads only here.
