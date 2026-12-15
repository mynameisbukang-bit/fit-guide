# Fit Guide — Personal iOS Fitness PWA Design Spec

## Intent
A single-user personal fitness web application (**Fit Guide**) designed for iOS Safari ("홈 화면에 추가" / standalone PWA) and desktop editing. Built around fast daily gym check-ins, weight tracking, visual progress charts, personalized 60–75 minute beginner-friendly routines, per-exercise YouTube video lookup, and persistent 2+ substitute exercise selection.

## Approved Direction & Visual Identity
- **App Name:** `Fit Guide`
- **App Icon:** Square `#0a0a0d` field with left-aligned two-line white (`#f4f4f6`) bold sans-serif wordmark (`Fit` / `Guide`) and neon yellow (`#e2ff32`) 4-pointed sparkle `✦` to the right of `Guide`, matching the user's cropped reference image with safe margins for iOS squircle masking.
- **Theme & Palette:** Black (`#060608`), dark surface (`#141418`, `#1E1E25`), electric blue (`#4535F2`, highlight `#7466FF`), neon yellow (`#E2FF32` with `#0A0A0C` ink). High-contrast muted text (`#A3A3B0`, `#787886`).
- **Layout:** Flex-column 100dvh viewport shell (`max-width: 460px` centered on desktop, edge-to-edge on mobile) with iOS safe-area insets and non-overlapping static bottom tab bar (`홈`, `캘린더`, `대시보드`, `프로그램`).

## Architecture & Easy Management
- **Zero-build static ES module PWA:** Plain HTML, Vanilla CSS, Vanilla JS ES modules (`data/exercises.js`, `js/logic.js`, `js/storage.js`, `js/charts.js`, `js/app.js`), `manifest.webmanifest`, `sw.js`. Runs cleanly on GitHub Pages with no bundler or build step; editing exercises or YouTube queries requires changing only `data/exercises.js`.
- **In-app editability:** Profile editing (height, current weight, target weight, goal, days/week), calendar date editing (attendance, weight, workout tag, memo, delete), per-slot exercise swaps (persisted, >= 2 substitutes per default slot), per-slot sets/reps/rest adjustments with reset, and JSON backup export/import (file download + share/clipboard fallback + validation).
- **Local persistence:** `localStorage` primary storage (`fitguide-app-v1`) with first-run profile setup sheet and optional sample-data loader in settings.

## Constraints & Invariants
1. Every generated workout day (warmup 5 min + strength + cardio + cooldown 5 min) falls within **60–75 minutes** for all valid profile combinations (heights 140–220 cm, weights 35–200 kg, goals `lose`/`muscle`/`keep`, 3/4/5 days/week).
2. Every default exercise slot in `TPL` offers at least **2 valid alternatives** in `EX`; cardio offers **4 alternatives** (`CARDIO_ALTS`).
3. Every exercise, warmup, cardio, cooldown, and substitute option exposes a working YouTube link button (custom `ytUrl` if set, otherwise YouTube search query).
4. Pure domain logic (`js/logic.js`), catalog integrity (`data/exercises.js`), and chart SVG rendering (`js/charts.js`) are covered by Node `node --test` unit tests.
