# قرارداد ماژول‌ها (Module Contracts) — v0.3

همهٔ قراردادهای نوع در `src/contracts/` (type-only) و interface ماژول‌ها در `src/core/contracts/module.ts` تعریف شده‌اند. هیچ ماژولی به پیاده‌سازی ماژول دیگر وابسته نیست.

## ۱. قرارداد ماژول (`LauncherModule`)

```ts
interface ModuleDescriptor { id: string; version: string; dependencies: readonly string[] }
interface ModuleContext  { storage: KeyValueStore; emit<K>(event: K, payload): void }
interface LauncherModule { descriptor; initialize(ctx): Promise<void>; shutdown(): Promise<void>; }
```
- ثبت با `core.register`؛ init به ترتیب وابستگی (Kahn)؛ shutdown معکوس.
- context ذخیره‌سازی تزریقی می‌دهد — ماژول‌ها هرگز global state نمی‌سازند.

## ۲. جدول مسئولیت‌ها

| ماژول | مسیر | مسئولیت (implemented) | designed-not-implemented |
|---|---|---|---|
| **profiles** | `src/modules/profiles/` | اعتبارسنجی سخت‌گیرانه، CRUD پروفایل روی KeyValueStore | همگام‌سازی ابری، import/export |
| **versions** | `src/modules/versions/` | اعتبار metadata (شکل رسمی)، resolve زنجیرهٔ inheritance با تشخیص حلقه/والد گم | همگام‌سازی manifest، دانلود، نصب |
| **runtime** | `src/modules/runtime/` | قواعد سازگاری Java، انتخاب قطعی runtime، اعتبار/ساخت JVM args | detect/Install/remove واقعی JVM، اجرا |
| **devices** | `src/modules/devices/` | پروفایل دستگاه با Available\<T\>، ادغام افزایشی جمع‌آوری | جمع‌آوری واقعی سخت‌افزار (نیازمند adapter بومی) |
| **performance** | `src/modules/performance/` | آمار آفلاین (avg/1% low/worst)، توصیهٔ preset با آستانه‌های مستند | نظارت زنده FPS/CPU/GPU/thermal |

## ۳. قراردادهای دامنه (`src/contracts/`)

| فایل | انواع اصلی | نکات |
|---|---|---|
| `profiles.ts` | `Profile`, `ModLoaderConfig`, `PerformancePreset`, `GameSettingValue` | فیلدها readonly؛ شناسه‌ها slug |
| `versions.ts` | `VersionMeta`, `VersionLibrary`, `AssetIndex`, `JavaVersion` | هم‌شکل manifest رسمی Minecraft (زیرمجموعهٔ دقیق) |
| `runtime.ts` | `JavaRuntimeInfo`, `RuntimeRequirement`, `JvmConfig` | منبع runtime چندمقداری و صریح |
| `devices.ts` | `DeviceProfile`, `DeviceCollector`, `OsInfo`, `GraphicsCapabilities` | همهٔ فیلدهای سخت‌افزاری `Available<T>` |
| `performance.ts` | `FrameStats`, `PerformanceSample`, `PresetRecommendation` | نمونه‌ها input تحلیل‌اند، نه اندازه‌گیری |
| `platform.ts` | `PlatformAdapter`, `PlatformId` | interface آیندهٔ adapter بومی |
| `storage.ts` | `KeyValueStore` | ذخیره‌سازی تزریقی |

## ۴. جریان داده بین ماژول‌ها (هماهنگی بدون وابستگی)

```
ProfileManager ──(Profile)──┐
VersionMeta + resolveChain ─┼─→ buildLaunchPlan(LaunchPlanDeps) ─→ LaunchPlan
RuntimeModule.selectFor ────┘         (buildJvmArgs تزریقی)
DevicesModule ──(Available facts)──→ PerformanceModule.recommend
```

- هماهنگی در `LauncherCore`/ترکیب (`src/services/launcherCore.ts`) انجام می‌شود؛ ماژول‌ها یکدیگر را صدا نمی‌زنند.

## ۵. قرارداد پل ارتباطی (`src/bridge/messages.ts`)

- `BridgeRequest | BridgeResponse | BridgeEvent` — envelope یکنواخت با `isBridgeMessage` (guard سخت‌گیرانه، JSON-only).
- نقل‌وانتقال (TurboModule/JNI/Swift) هنوز انتخاب نشده؛ شکل پیام‌ها از همین حالا قفل و تست شده.

## ۶. Adapter فعلی (`src/platform/js-adapter.ts`)

- پیاده‌سازی مرجع JS: همهٔ داده‌ها `unavailable('not-collected')`، فهرست JVM خالی = «شناسایی‌نشده». جایگزینی با adapter بومی بدون تغییر هسته انجام می‌شود.
