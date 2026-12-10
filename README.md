# Yuki

<p align="center">
  <strong>A Minecraft client ecosystem for Android and desktop.</strong><br/>
  Launcher foundation · Gameplay features · Native performance · Java compatibility
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Game-Minecraft-3C8527?style=for-the-badge&logo=minecraft&logoColor=white" alt="Minecraft"/>
  <img src="https://img.shields.io/badge/Platforms-Android%20%26%20Desktop-555555?style=for-the-badge&logo=devices&logoColor=white" alt="Android and desktop"/>
  <img src="https://img.shields.io/badge/Project-Client%20Ecosystem-6E40C9?style=for-the-badge" alt="Client ecosystem"/>
  <img src="https://img.shields.io/badge/Status-In%20Development-yellow?style=for-the-badge" alt="In development"/>
</p>

<p align="center">
  <a href="https://github.com/ahora8019/YukiClient">Repository</a> ·
  <a href="https://github.com/ahora8019/YukiClient/issues">Issues</a>
</p>

Yuki is the evolution of the SakuraCraft project into an independent Minecraft client ecosystem. It aims to bring together a capable launcher, integrated gameplay features, native performance work, and Java compatibility across Android and desktop.

Yuki is **not intended to be only a launcher**. The launcher is one part of a broader client experience, with the goal of building a coherent platform that can grow without losing the project's history.

## Vision

- **One ecosystem:** a consistent project direction across Android and desktop.
- **Launcher foundation:** manage game versions, runtimes, profiles, and launch configuration.
- **Gameplay features:** develop original client-side features that improve the in-game experience.
- **Native performance:** use platform-appropriate native components where they provide measurable benefits.
- **Java compatibility:** make runtime and version support explicit, testable, and device-aware.
- **Device-aware behavior:** adapt configuration to hardware capabilities instead of assuming every device is the same.

## Platform direction

| Platform | Direction |
| --- | --- |
| Android | Primary mobile experience, with device-aware performance profiles |
| Desktop | A broader client experience sharing the same product direction |
| Minecraft Java | Version and runtime compatibility, validated per supported configuration |

Compatibility claims will be added only after the relevant versions and devices have been tested.

## Engineering principles

1. Keep the launcher separate from gameplay and client subsystems.
2. Prefer measurable performance improvements over speculative optimization.
3. Isolate platform-specific code behind clear interfaces.
4. Treat runtime compatibility as a tested capability, not a badge.
5. Preserve project history while allowing the architecture to evolve.
6. Document supported devices, Minecraft versions, and known limitations honestly.

## Project status

Yuki is under active development and its architecture and implementation are evolving. This README describes the product direction; it does not claim that every planned feature or platform target is already available.

## Roadmap

- [ ] Establish the shared project architecture and development workflow.
- [ ] Stabilize the launcher foundation and runtime management.
- [ ] Define supported Minecraft versions and runtime combinations.
- [ ] Build device-aware Android profiles.
- [ ] Develop the first integrated client-side features.
- [ ] Expand desktop support and validate cross-platform behavior.
- [ ] Publish compatibility and performance results from reproducible tests.

---

<p align="center">
  <sub>From launcher foundations to a complete Minecraft client ecosystem.</sub>
</p>
