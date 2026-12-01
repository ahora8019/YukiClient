# SakuraCraft — Frontend Architecture Review

Date: 2026-12-01 · Scope: frontend (UI shell, design system, navigation, UI services)
Prepared as the first deliverable of the frontend engineering mandate. This document reports only
verified repository facts and clearly labels anything unverified. It does not claim Android/iOS
device compatibility, successful APK builds, or any Minecraft runtime capability.

## 1. Current architecture

Repository state at review time:

- `main` contains only `README.md` (commit `c696c9c`).
- The launcher shell lives in PR #1 (`feat/launcher-shell`, 9 files, +489 lines) and a foundation
  pass lives in PR #2 (`feat/frontend-foundation`, stacked on PR #1, 6 files, +192/−41).
- This review branch (`arena/277c0106-sakuracraft`) was created from `main` and carries the exact
  content of PR #1 + PR #2 via cherry-pick (original commits preserved, nothing rewritten) so that
  follow-up frontend work has a single reviewable base.
- CI: `.github/workflows/validate.yml` (typecheck on push/PR), `.github/workflows/android-apk.yml`
  (expo prebuild + Gradle debug APK artifact), and `.eas/workflows/build-android.yml` (EAS cloud
  build on push to `feat/launcher-shell` / `main`).
- `app.json` contains `extra.eas.projectId` `dc611fa9-b841-4c11-bd45-e989186e2bab`. This is an Expo
  project identifier only; it is not evidence of a successful build.

Application structure (PR #2 state):

- Single `App.tsx` (~290 lines) containing top bar, tab shell, Home screen, quick cards,
  placeholder screens, and all styles.
- `src/theme/tokens.ts` — partial design tokens (10 colors, spacing, radii).
- `src/services/capabilities.ts` — typed, UI-only capability model (`not-connected` / `planned`).
- `src/components/FeatureState.tsx` — honest "service not connected" state component.
- Navigation is a local `useState` tab switcher (Home / Versions / Library / Device / Settings).
  There is no navigation library, no screen persistence, no state container.

## 2. Screens and components

| Area | State | Notes |
| --- | --- | --- |
| Home | Implemented (static) | Hero, disabled Play, quick-access cards, notice card |
| Play | Intentionally disabled | Rendered as a disabled control with `COMING SOON`; no launch path exists |
| Versions | Placeholder | Uses `FeatureState` (honest not-connected state) |
| Library | Placeholder | Uses `FeatureState` |
| Device | Placeholder | Uses `FeatureState` |
| Settings | Placeholder | Uses `FeatureState` (`planned`) |
| Components | Minimal | `FeatureState`, inline `QuickCard`, inline `Label`, inline top/tab bars |

There is no Play screen, no account UI, no download UI, no runtime status UI, and no error/log
surface. Per the capability model, none of these may render fake data.

## 3. UI/UX risks

1. **Accessibility** — smallest text is 10–11 px; text-symbol glyphs (⌂ ▣ ◇ ▤ ⚙ ▶ ✦ ↗) are used
   instead of a real icon set; dynamic type is untested; contrast of muted text
   (e.g. `#747B8B`, `#555D6B` on `#0A0D14`) is borderline at small sizes.
2. **Safe areas / edge-to-edge** — `app.json` sets `edgeToEdgeEnabled: true` while the app uses
   React Native core `SafeAreaView`, which does not reliably handle Android edge-to-edge insets or
   iOS bottom insets. Needs a deliberate safe-area strategy and device testing.
3. **Design tokens underused** — many hardcoded colors remain in `App.tsx` (near-duplicate text
   whites `#F5F2F7` / `#F7F2F7` / `#F2EDF2` / `#FFF9FC`, multiple near-black inks). The palette
   needs consolidation into a real semantic scale.
4. **No motion layer** — transitions between tabs and cards are instant. The product spec requires
   professional animation with reduced-motion respect; nothing exists yet.
5. **Disabled Play affordance** — opacity 0.82 still reads as pressable to some users; the state is
   accessible (roles/labels are correct) but visually weak.
6. **Fixed dimensions** — hero `minHeight: 340`, fixed icon/title sizes; small-screen and large-font
   behaviour is unverified on devices.

## 4. Incomplete areas (frontend-relevant)

- Real navigation architecture and deep state persistence.
- Settings screen and preference storage.
- Animation/motion system.
- UI service layer (typed interfaces for version/profile/device/runtime data) — currently only the
  static `capabilities` model exists.
- Account UI, download/install progress UI, runtime status and error surfaces (blocked on engine
  contracts, but the UI contracts can be designed now).
- Tests (none configured), lint (none configured), lockfile (not committed at review start).
- Dependency alignment: `react-native@0.81.4` vs Expo SDK 54 expectation `0.81.5`,
  `expo-status-bar@~3.0.8` vs expected `~3.0.9` (verified against
  `node_modules/expo/bundledNativeModules.json`).

Out of frontend scope but relevant to UI contracts: Java runtime, JVM/JNI integration, renderer,
Rust performance engine, Microsoft auth, mod loaders. None are implemented; the UI must keep
reporting them as not connected.

## 5. Dependencies (verified from `package.json` + install)

Runtime: `expo ~54.0.0`, `react 19.1.0`, `react-native 0.81.4`, `expo-status-bar ~3.0.8`.
Dev: `typescript ~5.9.2`, `@types/react ~19.1.10`.
No navigation, animation, storage, or test libraries. No lockfile was committed before this review.

## 6. Design direction

- Keep the existing identity: deep navy background (`#0A0D14`), sakura accent (`#F3A6C8`), quiet
  surfaces, editorial hero type. It is distinctive and avoids the cliché "gaming neon" look the
  spec forbids.
- Consolidate the palette into semantic tokens (background/surface/border/text/accent roles),
  one typography scale, one elevation scale, one motion scale. Remove near-duplicate values.
- Replace glyph icons with one coherent icon strategy (vector icons), keeping accessibility labels.
- Build a small primitive set: Button (primary/disabled/loading), Card, Badge/Pill, SectionHeader,
  EmptyState/FeatureState, Screen scaffold. Screens compose primitives only.
- Motion: measured transitions (tab content fade/slide, card press feedback), always gated by
  reduced-motion settings and cheap enough for low-end devices.
- Honesty as a design feature: every screen shows real capability state (connected / planned /
  not-connected) — never mock launchers, versions, or hardware data without explicit labels.

## 7. Frontend infrastructure needed

1. **Module structure** — `src/screens`, `src/components`, `src/navigation`, `src/services`,
   `src/theme`, `src/state` with one-way dependencies (screens → components/services → theme).
2. **UI service contracts** — typed async interfaces (`IVersionService`, `IProfileService`,
   `IDeviceService`, `IRuntimeService`, `ISettingsStore`) returning explicit
   `idle/loading/error/ready` states, with a stub implementation that honestly reports
   `not-connected`. Engine teams implement the real adapters later without UI rewrites.
3. **State layer** — a minimal observable store for UI state (active profile, capability events,
   settings) with persistence behind `ISettingsStore`.
4. **Quality gates** — committed lockfile, lint config, unit/component tests (jest-expo +
   testing-library), CI jobs that run them, and platform export checks. Device/EAS results must be
   reported only when actually observed.
5. **Safe-area & a11y pass** — deliberate inset handling and screen-reader/dynamic-type coverage.

## 8. Staged development plan

| Stage | Content | Exit criteria |
| --- | --- | --- |
| A — Foundation consolidation (this change) | Preserve PR #1/#2 work on one branch; align RN/expo-status-bar with Expo SDK 54; commit lockfile; extract screens/components/navigation modules without visual change | typecheck + android/ios export pass locally; diff reviewable |
| B — Design system | Semantic palette consolidation, typography scale, icon strategy, primitives (Button, Card, Badge, SectionHeader, EmptyState) | Storybook-less demo screen or documented primitives; no visual regressions beyond approved palette consolidation |
| C — Motion | Reanimated-based transitions via `expo install`, reduced-motion support, press feedback | Motion budget documented; works on low-end profile |
| D — UI services & state | Typed service contracts, stub adapters with honest states, settings persistence, runtime status surface | All screens consume contracts; stub data explicitly labelled |
| E — Verification | Tests, lint, CI hardening, safe-area/a11y device pass, EAS/APK builds | Results reported only after real runs |

The v0.x version ladder from the master plan maps onto these stages (A/B → v0.2, D → v0.3–v0.5 UI
side; runtime milestones remain owned by the engine track).

## Verification performed for this review and its commits

- `npm install` — succeeded (715 packages).
- `npm run typecheck` — passed (strict TypeScript).
- `npx expo export --platform android` — JS bundle exported successfully (1.74 MB Hermes bundle).
- `npx expo install --check` — could not reach the Expo API from this sandbox; the RN 0.81.4 →
  0.81.5 and expo-status-bar ~3.0.8 → ~3.0.9 expectations were instead verified offline against
  `node_modules/expo/bundledNativeModules.json`.
- GitHub Actions history: early runs on `feat/launcher-shell` failed within ~3 seconds (no steps
  recorded — runner-side), the latest `Validate launcher` run on `feat/frontend-foundation` passed
  (typecheck, 40 s). EAS workflow check entries show one `pass` and one `fail`; no installable APK
  artifact has been verified by this review. An Expo export is not an APK, not an iOS build, not a
  signing check, and not a device test.

## Scope boundary

No Minecraft runtime, Java/JVM, renderer, Rust engine, authentication, or download system is
implemented or modified by frontend work. The frontend owns presentation, state, and the typed
contracts those engines will plug into.
