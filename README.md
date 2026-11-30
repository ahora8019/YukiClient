# SakuraCraft

A mobile-first launcher shell for the future SakuraCraft Minecraft Java launcher.

## Current milestone: Launcher UI preview

This repository contains the first Expo / React Native application shell:

- Home dashboard with a disabled Play action
- Versions, Library, Device, and Settings sections
- Working bottom-tab navigation
- Dark Japanese-inspired visual identity
- Strict TypeScript configuration
- Android cloud-build configuration for APK previews

> Minecraft installation, authentication, Java runtime, rendering, mods, and gameplay are intentionally not implemented in this milestone.

## Stack

- Expo SDK 54
- React Native 0.81
- React 19
- TypeScript

## Local development

```bash
npm install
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
