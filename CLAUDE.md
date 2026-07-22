# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

There is no lint, test, or typecheck script configured — verify changes by running `npx tsc --noEmit` and by launching the app.

```bash
npm start          # expo start — Metro bundler, scan QR or press a/i/w
npm run android     # expo start --android
npm run ios         # expo start --ios
npm run web          # expo start --web
npx tsc --noEmit    # typecheck (no build step otherwise; strict mode is on)
```

There is no automated test suite in this repo.

## Architecture

React Native app (Expo SDK 57, React 19, TS strict) with two screens and no backend — all state is local, persisted to `AsyncStorage` as a single JSON blob.

- **Navigation**: `App.tsx` wraps everything in `WardrobeProvider` then a native-stack navigator with two routes, `Home` and `Wardrobe` (see `types/index.ts` `RootStackParamList`).
- **State**: `context/WardrobeContext.tsx` is the single source of truth — a reducer-backed context storing `Wardrobe[]` under `AsyncStorage` key `@clothes_sudoku_v1`. Loads once on mount, writes on every change after load. `migrateWardrobe` backfills fields (e.g. `hints`) missing from older persisted data — extend this when adding new `Wardrobe` fields.
- **Data model** (`types/index.ts`): each `Wardrobe` has fixed-length parallel arrays `cells: (ClothingItem | null)[16]` (the photographed garments) and `hints: (string | null)[16]` (placeholder text for empty cells, e.g. from a template). The "sudoku" is a hardcoded 4x4 = 16 grid.
- **Screens**:
  - `screens/HomeScreen.tsx` — list of wardrobes, create (name → optional template from `data/templates.ts` → navigate), rename/delete via long-press.
  - `screens/WardrobeScreen.tsx` — the 4x4 grid. Tap an empty cell to add a photo (camera/library via `expo-image-picker`); tap a filled cell to toggle it into the outfit selection; long-press for edit actions. Images are copied into permanent app storage (`saveImagePermanently`, using `expo-file-system`'s `File`/`Directory` classes) since picker URIs are ephemeral.
- **Outfit assembly**: `components/OutfitViewer.tsx` takes the currently-selected cells and groups them by body zone using `utils/categorize.ts`'s `detectZone`, which keyword-matches the item's hint/label (Spanish + English keywords) into `outer | top | bottom | shoes | other`, then renders a stacked "mannequin" preview.
- **Reusable UI**: `components/ClothingCell.tsx` (single grid cell, image/hint/plus states) and `components/TextInputModal.tsx` (generic prompt-style modal used for naming/renaming/labeling throughout).

## Conventions

- UI copy is in Spanish (Alert dialogs, labels, placeholders) — keep new user-facing strings consistent with this.
- Dark theme only (`app.json` sets `userInterfaceStyle: dark`); hardcoded colors follow the palette `#121212` background, `#1e1e1e`/`#2a2a2a` surfaces, `#D4AF37` gold accent, `#888`/`#666` muted text.
- Styling is `StyleSheet.create` at the bottom of each file — no shared theme/style module exists yet.
