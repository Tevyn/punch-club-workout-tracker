# Iron Club (working title)

A weightlifting tracker with Punch Club-style pixel art and RPG progression: confirming a set animates the weight and sends XP bubbles into the trained muscles.

`npm run dev` (port 5173) · `npm run typecheck` · `npm run build`

## Stack
Vite + React 19 + TS. No other runtime deps besides the Silkscreen font. Mobile-first, max 480px wide.

- **DOM** for UI (forms, lists), styled as pixel art in `src/styles.css`.
- **Canvas** for scenes (weights, muscle map, avatar, XP), at a fixed low art resolution (180 px wide) scaled up by an integer factor (`PixelCanvas`).
- `--p` (CSS) = one art pixel = the canvas scale, set in `App.tsx`. Size DOM borders and spacing in multiples of `var(--p)` so they match the canvas pixels.

## Layout
```
src/data/       pure domain: muscles, exercise library, types, xp/levels, plate math, seeds, storage
src/store.ts    single store: update(draft => …) clones, mutates, persists, notifies; actions; useAppState()
src/pixel/      engine bits: char-grid sprites, 3x5 bitmap font, color utils, PixelCanvas, synth sfx
src/scenes/     canvas art: body.ts (musculature), weights.ts (barbell/dumbbell/kettlebell/cable), stage.ts (workout scene), home.ts, avatar.ts
src/screens/    Home, Workout, Templates (list + editor), Split
src/components/ ExerciseCard (template editor), ExercisePicker, Stepper
```

## Art conventions
- Sprites are char grids + palette (`pixel/sprite.ts`). Author only the left half and use `mirrorHalf`. Auto-outline adds the ink border.
- The avatar (character sprite) appears only on the Gym home screen. Workouts use the abstract musculature chart: a neutral silhouette with no face, hair or clothes.
- Muscle model (`scenes/body.ts`): uppercase letter = a muscle, lowercase = the same muscle shaded, `1` = neutral silhouette. Separation lines between muscles are computed automatically. Each muscle's pixel list is exposed so bubbles can aim at it.
- Weights are drawn whole and centered. Plates are deliberately thicker than real ones so every plate can show its number (rotated, reading top to bottom). Dumbbell and kettlebell numbers are printed on the face.
- Workout stage: weight scene on the left, muscle chart panel on the right (front above back). Rep motion constants live in `REP` in `stage.ts`.
- Hats and skins: draw extra sprite layers at the avatar's origin in `drawAvatar`.
- No explanatory helper text in the UI: screens must be clear on their own. The workout screen doesn't show muscle tags, because the chart already shows the muscles.
- `Stage` is imperative. React calls `setIdle` (what's on the bar between sets) and `playSet` (animate reps, bubbles, level-up banners). The scene owns all animation state.

## Domain rules (decided)
- Workout screen: one current-set panel (weight/reps steppers, one Lift button, chips for this exercise's sets) plus an Up Next drawer holding the whole session (jump to any set, add/remove sets and exercises, discard). Editing the current set's weight/reps carries over to later unfinished sets of that exercise that still had the old value.
- Units: lb only for now. Bar is 45; plates are 45/35/25/10/5/2.5, loaded greedily per side. Dumbbell weight is per hand. Kettlebell is a single bell.
- XP per set = weight × reps to each primary muscle, 50% to each secondary. No decay.
- Level curve: total XP to reach level L = 2000·(L−1)^1.5.
- Lifetime XP = frozen per-session XP in history + confirmed sets in the active session (derived, never stored as a running total). Un-confirming a set removes its XP.
- Templates store the *last performed* numbers. Finishing writes the session's exercises and sets back into the template, and moves the rotation past that template. Finishing with zero confirmed sets just closes the session: no history entry, no write-back, rotation unchanged.
- The active session is persisted, so a reload resumes it.
- Persistence goes only through `data/storage.ts` (localStorage key `ironclub:state`, versioned with `migrate()`), so accounts can replace it later.

## Not built yet
Real art pass · rest timer · history/progress screen · kg toggle · bodyweight exercises · custom exercises · skins/hats · accounts/sync · PWA/offline.
