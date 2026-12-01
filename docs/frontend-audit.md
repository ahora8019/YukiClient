# SakuraCraft — frontend audit and first milestone

## Verified repository state

- `main` contains only a README. The Expo / React Native shell lives on `feat/launcher-shell` and is proposed in pull request #1; it has not been merged.
- The shell has a Home screen and four manually switched placeholder tabs: Versions, Library, Device, and Settings. Play is disabled; there is no separate functional Play screen.
- The UI is currently in one `App.tsx`, with component-local tab state and inline styles. There is no connected launcher service, persistent UI state, account, runtime, renderer, version manager, mod manager, or device profiler.
- The checked-in stack is Expo SDK 54, React Native 0.81.4, React 19.1, and strict TypeScript. There is no configured lint or automated test script and no checked-in npm lockfile. The original shell also did not include a `.gitignore`.
- `npx expo install --check` reports that the installed Expo version expects React Native 0.81.5 rather than the declared 0.81.4. This discrepancy needs a separately reviewed dependency update and real-device validation.
- The latest inspected GitHub Actions jobs for validation and APK build failed without an assigned runner or recorded steps. The underlying service-side cause and the outcome of any EAS build have not been verified. The `extra.eas.projectId` in `app.json` is an Expo project identifier, not proof of a successful build.

## Risks and opportunities

- Small labels, fixed dimensions, and text-symbol icons need accessibility and device testing, especially with large font sizes and Android edge-to-edge insets.
- The four placeholder screens cannot determine whether a user has installed versions or library content. They should say a service is not connected rather than asserting an empty result.
- Theme values and feature status should be shared without introducing runtime dependencies into UI code.
- Native integration, Microsoft authentication, performance claims, and iOS Java execution require independent implementation and real-device verification.

## Staged frontend plan

1. **Foundation (this change):** shared design tokens, a typed UI capability model, honest empty/service states, and accessible tab/button semantics. Preserve the existing navigation and disabled Play action.
2. **Design system and navigation:** incrementally extract primitives and screens; test safe-area handling, screen readers, dynamic type, and small screens on Android and iOS before selecting further dependencies.
3. **UI services:** define typed, platform-independent interfaces and observable loading/error states; connect real services only when available. Keep mock data explicitly labelled.
4. **Motion and persistence:** add measured, reduced-motion-aware transitions and safe preference persistence without blocking weaker devices.
5. **Verification:** add component tests, linting, reproducible dependency installation, and actual device/EAS build checks. Report platform/build results only after they are observed.

## Scope of this milestone

This is a small improvement on top of the existing shell, not an implementation of Minecraft launch. No runtime, rendering, authentication, download, or native-engine architecture is modified. Any separate browser preview is a design companion, not an Expo build or an assertion of mobile compatibility.

## Checks performed for the foundation change

- `npm run typecheck` — passed locally.
- `npx expo export --platform android` — JavaScript bundle exported locally.
- `npx expo export --platform ios` — JavaScript bundle exported locally.
- `npx expo install --check` — reported the React Native 0.81.4 / 0.81.5 compatibility discrepancy above; it did not pass.
- `git diff --check` — passed for the tracked changes.
- No lint script is configured in this repository. An Expo export is not an APK, an iOS build, a signing check, or a real-device test.
