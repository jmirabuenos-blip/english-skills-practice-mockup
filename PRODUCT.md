# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Primary: CCS students** at Naga College Foundation (enrolled in IRS 2 / GEC 1 during the study) practicing English on their own phone, their laptop, or the college's computer lab, outside class time and at their own pace. Their job: find out which words and sentences they get wrong, and fix them.
- **Secondary: content team, English validators, and administrators** (web only): add and import practice items, approve or return them, review the pronunciation-feedback check, read the common-errors report, and correct records.
- Design attention goes to the student screens first; admin screens must stay clear and functional.

## Product Purpose
A non-gamified English skills practice application for College of Computer Studies students. Students choose a skill (speaking, listening, reading, writing by keyboard), then a topic (words, vocabulary, sentences), and get immediate feedback. Speaking uses a speech API that scores pronunciation and flags the words to practice again. Success: students find it usable and useful (SUS, perceived usefulness), the feedback agrees with English validators, and the system works on the devices and connections students actually have.

## Positioning
Feedback that is **checked** and content that is **validated**: the speech API's pronunciation judgments are compared with English validators (percent agreement, Cohen's kappa), and no practice item reaches students until an English validator approves it. Content is aligned to the CCS courses and needs assessment rather than general-purpose lessons (ELSA Speak, Duolingo, Microsoft Reading Coach).

## Operating Context
- Research project with a defended concept note; this is a localhost mockup shown to the adviser and panel.
- Web application plus a separate Android application sharing one backend; the Android app follows Android conventions (bottom navigation, system back, large touch targets) with the same visual design as the web. iOS users use the web version.
- Used on lab computers (shared devices), personal laptops, and Android phones with sometimes weak or metered connections.

## Capabilities and Constraints
- Student: accounts, first-use device check, four skills with immediate feedback, listen-and-compare playback of the student's own recording (kept on the device, discarded on leaving the item), personal practice-word list, results, private progress (no ranking), settings (voice consent, shared-device mode, larger text, motion).
- Offline downloads and later sync on the **Android app only** (listening, reading, writing); speaking always needs internet; the web version is online-only.
- Admin/validator (web): content manager, spreadsheet import with automatic checks, AI-drafted items flagged for validators, validation queue, pronunciation-feedback check, anonymous common-errors report (shown only with at least 10 learners; an example layout with made-up figures is available for demos), learner records with void-and-reason.
- **Excluded:** points, badges, streaks, leaderboards, levels, rewards, mascots, general file posting, student-facing generative AI, iOS app.
- Mockup stack: plain HTML/CSS/JS served on localhost; real system: Laravel/MySQL backend, React web, React Native Android.

## Brand Commitments
- Must never read as gamified (the panel removed gamification).
- Celebration limited to one confetti burst when an activity is finished.

## Evidence on Hand
- All practice items, glossary entries, and pronunciation-check rows are **sample content**; no study data exists yet. Do not invent results, users, testimonials, or accuracy figures.
- No logo or official NCF/CCS brand assets have been supplied.

## Product Principles
1. Feedback before reward: motivation comes from specific, immediate feedback, never from points or competition.
2. Nothing unverified reaches students: content is validator-approved; AI output is checked.
3. Practice fits the student's real conditions: shared lab PCs, phones, weak internet.
4. Private by default: no rankings; voice is used only for scoring and the student's own replay.

## Accessibility & Inclusion
Learners of English as a second language: plain wording, legible type (Atkinson Hyperlegible family), larger-text option, reduced-motion support, keyboard and screen-reader labels, touch targets ≥ 44px on Android.
