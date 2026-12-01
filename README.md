# SakuraCraft

A mobile-first launcher shell for the future SakuraCraft Minecraft Java launcher.

## Current milestone: v0.2.0 — Redesigned launcher UI

The launcher UI has been redesigned into a premium, dark-first experience:

- Home hub with honest runtime status, selected version, device snapshot and shortcuts
- Versions screen with live search, filters and labelled sample catalog
- Profiles screen with memory-allocation preview controls
- Settings with live accent themes (Sakura / Fuji / Mizu), reduce-motion and session preferences
- Design system: semantic tokens, reusable primitives (Button, Panel, StatusBadge, SegmentedControl…)
- Motion: UI-thread micro-interactions via Reanimated 4, respecting reduced motion
- Library and Device sections reachable from Home

> Minecraft installation, authentication, Java runtime, rendering, mods, and gameplay are intentionally not implemented in this milestone. Sample content is always visibly labelled; disconnected services report honest states.

## Repository layout

```
App.tsx                 Launcher shell (providers, top bar, content area, tab bar)
src/
  components/           Reusable UI: chrome (TopBar, TabBar) + ui/ primitives (Button, Panel,
                        StatusBadge, SectionHeader, SegmentedControl, StatTile, ListRow, SwitchRow)
  screens/              Screen compositions (Home, Versions, Profiles, Settings, Library, Device)
  navigation/           Tab + sub-screen model shared by screens and navigation UI
  state/                Session UI state (accent theme, selections, preferences) — in-memory
  services/             Typed UI-only capability model + clearly-labelled sample data
  motion/               Motion helpers (press feedback, animated offsets, reduce-motion aware)
  theme/                Design tokens + accent theme system
docs/                   Architecture reviews and engineering notes
```

## Stack

- Expo SDK 54
- React Native 0.81.5 (pinned to the Expo SDK 54 bundled expectation)
- React 19
- TypeScript (strict)

## Development

```bash
npm install
npm run typecheck
npx expo start
```

## Android APK

Install EAS CLI, authenticate with an Expo account, then run:

```bash
eas build --platform android --profile preview
```

The preview profile produces an installable APK. Cloud builds require an Expo account and are subject to Expo's current plan limits.

## Android application ID

`com.ahora8019.sakuracraft`
