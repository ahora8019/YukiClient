# معماری Sakura Client — دید Cross-Platform

> نام محصول از «SakuraCraft» به «Sakura Client» تغییر کرده است (فقط نام نمایشی؛ نام مخزن، شناسه‌های package/bundle و مسیرهای import بدون تغییر مانده‌اند). این سند معماری هدف محصول را پوشش می‌دهد؛ هر بخش مشخص می‌کند **پیاده‌سازی‌شده** است یا **طراحی آینده**.

## چشم‌انداز محصول

Sakura Client یک اکوسیستم سه‌بخشی برای Minecraft Java است:

| بخش | نقش | وضعیت |
|---|---|---|
| **Sakura Launcher** | مدیریت نسخه‌ها، Java Runtime، Profiles، Mod Loaderها، فایل‌ها و احراز هویت Microsoft | هسته و Profile/Version/Device در v0.3–0.4 پیاده‌سازی شده؛ نصب/دانلود/Auth آینده |
| **Sakura Client** | HUD، ماژول‌های PvP، FPS/CPS/Ping، Keystrokes، Armor Status، Crosshair، Zoom، Toggle Sprint | **طراحی آینده** (هیچ‌کدام پیاده‌سازی نشده) |
| **Sakura Engine** | Runtime Management، Performance Optimization، Device Profiling، Memory Management، Input Processing، Graphics | Device Compatibility Analyzer پیاده‌سازی‌شده؛ بقیه آینده |

پلتفرم‌های هدف: **Android (اولویت فعلی)** → Windows (اولین هدف دسکتاپ) → Linux، macOS، iOS. معماری نباید به Android قفل شود.

---

## ۱. معماری Launcher (پیاده‌سازی‌شده در هسته)

- **UI (React Native/Expo):** `src/screens`, `src/components`, `src/state` — مالک ناوبری، Design System، انیمیشن‌ها و UI state. هیچ وابستگی مستقیم به اجرا/JVM.
- **هستهٔ لانچر (`src/core/`):** چرخهٔ حیات ماژول‌ها، ثبت وابستگی‌محور، خطای متمرکز (`LauncherError`)، رویدادهای typed (`EventBus`)، برنامهٔ پرتاب (`LaunchPlan` — فقط طرح، بدون اجرا).
- **ماژول‌های دامنه (`src/modules/`):** profiles (اعتبارسنجی + CRUD)، versions (metadata + زنجیرهٔ inheritance)، runtime (سازگاری/انتخاب Java + JVM args)، devices (پروفایل دستگاه با `Available<T>`)، performance (آمار آفلاین)، device-compat (تحلیل سازگاری).
- **ترکیب (`src/services/launcherCore.ts`):** Composition Root — انتخاب پیاده‌سازی Storage فقط این‌جا (Dependency Inversion).

## ۲. معماری Client (آینده — طراحی اولیه)

- HUD و ماژول‌های درون‌بازی **جزیره‌ای جدا** از Launcher خواهند بود: یک پروسه/لایهٔ مستقل که از راه قرارداد `BridgeMessage` (در `src/bridge/messages.ts` — از قبل طراحی و تست‌شده) با هسته ارتباط دارد.
- پیکربندی ماژول‌ها (Module Configuration) در Shared Core ذخیره می‌شود تا بین پلتفرم‌ها مشترک بماند.
- هیچ UI از جنس Expo در هستهٔ Client قرار نمی‌گیرد؛ ورودی (Input Processing) از Platform Adapter می‌آید.

## ۳. معماری Engine (ترکیبی: بخشی پیاده‌سازی‌شده)

- **پیاده‌سازی‌شده:** Device Profiling (`src/contracts/devices.ts` + Providerها)، Device Compatibility Analyzer (موتور تحلیل خالص `src/modules/device-compat/analysis.ts` — مستقل از UI و پلتفرم، آستانه‌های مستند و قابل تنظیم).
- **آینده:** Runtime Management (detect/Install/remove واقعی JVM)، Performance Engine زنده (FPS/thermal)، Memory Management، Graphics Integration.
- قاعده: هر موتور تحلیل **خالص** است (ورودی داده، خروجی گزارش)؛ جمع‌آوری داده فقط از Platform Adapter.

## ۴. ماژول‌های مشترک (Shared Core)

| ماژول | مسیر | اشتراک بین پلتفرم‌ها |
|---|---|---|
| Device Compatibility Analysis | `src/modules/device-compat/` | ✅ کامل (خالص) |
| Profile Management | `src/modules/profiles/` | ✅ کامل |
| Settings (منطق مثل reduce-motion) | `src/state/reduce-motion.ts` | ✅ کامل |
| Module Configuration | قراردادها (`src/contracts/`) | ✅ (type-only) |
| Performance Recommendations | `src/modules/performance/` | ✅ کامل (آستانه‌ها مستند) |
| Version Metadata | `src/modules/versions/` | ✅ کامل |

- **تست‌شده:** تست معماری (`src/core/platform-independence.test.ts`) تضمین می‌کند هیچ‌کدام از این‌ها react-native یا expo را import نکنند و ماژول‌ها به `src/platform` وابسته نباشند.

## ۵. ماژول‌های وابسته به پلتفرم (Platform Adapters)

| پلتفرم | Adapter | وضعیت |
|---|---|---|
| Android | `ReactNativeDeviceInfoProvider` (JS: مدل/OS) + adapter بومی Kotlin آینده (CPU/RAM/GPU) | بخش JS پیاده‌سازی‌شده؛ بخش بومی آینده |
| iOS | adapter بومی Swift (utsname/UIDevice) | آینده — محدودیت JIT مستند |
| Windows | adapter دسکتاپ (WMI/registry) | آینده |
| Linux | adapter دسکتاپ (/proc, sysfs) | آینده |
| macOS | adapter دسکتاپ (sysctl) | آینده |

مرز وابستگی: **هر adapter فقط `src/contracts` را پیاده‌سازی می‌کند** (`DeviceCollector`, `PlatformAdapter`) و هرگز به هسته یا UI وارد نمی‌شود. افزودن دسکتاپ = افزودن یک پیاده‌سازی جدید، بدون تغییر هسته (تست‌شده با تزریق fixture).

## ۶. یکپارچگی Runtime (آینده)

- JVM هرگز درون پروسهٔ React Native اجرا نمی‌شود؛ لایهٔ بومی فرآیند جدا می‌سازد (`docs/architecture/runtime-strategy.md`).
- `buildJvmArgs` از ماژول runtime تزریق می‌شود؛ طرح پرتاب (`LaunchPlan`) از قبل آماده است.
- ریسک‌ها: حافظهٔ دستگاه‌های پایین‌رده، natives/LWJGL متناسب با ABI، scoped storage — در سند runtime-strategy مستند شده.

## ۷. معماری دسکتاپ آینده (Windows اول)

- UI دسکتاپ (React Native Windows یا لایهٔ وب) روی همان Shared Core می‌نشیند؛ `DeviceCollector` دسکتاپ اضافه می‌شود.
- تحلیل سازگاری فعلی خانواده‌های windows/linux/macos را **Undetermined** گزارش می‌کند (صداقت: هنوز پشتیبانی نشده) — نه Unsupported، چون در نقشه راه است.
- شناسه‌های انتشار دسکتاپ (bundle/app-id) جدا از موبایل خواهند بود.

## ۸. یکپارچگی درون‌بازی Minecraft (آینده)

- ارتباط HUD/ماژول‌ها با بازی از راه لایهٔ Injection/Mod (مثلاً Fabric mod برای نسخه‌های جاوا) خواهد بود — خارج از scope فعلی و نیازمند design امنیتی/سازگاری جدا.
- قرارداد `BridgeMessage` همین حالا سمت Engine قفل شده تا مسیر داده بین Launcher ↔ Client ↔ بازی یکنواخت بماند.

---

## جمع‌بندی وضعیت

- **پیاده‌سازی‌شده در این مأموریت:** Device Compatibility Analyzer (کامل با UI)، قراردادهای cross-platform، تست‌های استقلال هسته، مسیرهای مشترکِ نام‌برده در بخش ۴.
- **طراحی‌شده/آینده:** بخش‌های Client (HUD/PvP)، Engine زنده، adapterهای بومی، دسکتاپ، اجرای Minecraft.
- هیچ وابستگی جدیدی برای این مأموریت اضافه نشد (جز `@types/node` صریح برای تست معماری fs).
