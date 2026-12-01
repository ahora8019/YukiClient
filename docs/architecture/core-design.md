# طراحی هستهٔ لانچر (Core Design) — v0.3

این سند جزئیات `src/core/` را پوشش می‌دهد: چرخهٔ حیات، ماشین حالت، خطا، رویداد، برنامهٔ پرتاب و ذخیره‌سازی. همهٔ موارد پیاده‌سازی و با تست پوشش داده شده‌اند مگر جایی که صراحتاً «آینده» نوشته شده.

## ۱. LauncherCore (`src/core/application/launcher-core.ts`)

### رابط عمومی

```ts
createLauncherCore({ storage?: KeyValueStore; onEventError?: (e: unknown) => void }): LauncherCore

core.register(module): Result<void, LauncherError>       // فقط قبل از initialize
core.initialize(): Promise<Result<CoreStatus, LauncherError>>
core.shutdown(): Promise<Result<void, readonly LauncherError[]>>
core.getState(): CoreState
core.getModuleState(id): ModuleState
core.getModule(id): LauncherModule | undefined
core.getStatus(): CoreStatus
core.events: EventBus<CoreEventMap>
```

### ماشین حالت

- هسته: `created → initializing → ready | failed` ، `ready → stopping → stopped` (جدول `canTransitionCore` در `src/core/lifecycle/transitions.ts`).
- ماژول: `registered → initializing → ready` ، `initializing → failed` ، `ready → stopped` (terminal).
- گذارهای نامعتبر **رد** می‌شوند (خطای سخت‌گیرانه، نه نادیده‌گیری).

### ترتیب راه‌اندازی ماژول‌ها

- وابستگی‌ها با الگوریتم **Kahn** مرتب می‌شوند؛ پایدار نسبت به ترتیب ثبت (ماژول‌های هم‌سطح به همان ترتیب ثبت).
- وابستگی گم → `CORE_MISSING_DEPENDENCY` با `details: { missing, moduleId }`.
- حلقهٔ وابستگی → `CORE_DEPENDENCY_CYCLE` با فهرست حلقه.
- خطا در init یک ماژول → `CORE_MODULE_INIT_FAILED` (با `cause` پیچیده‌شده)، ماژول‌های آماده به **ترتیب معکوس** متوقف و هسته `failed` می‌شود (fail-fast، بدون state نیمه‌آماده).
- init دوباره یا shutdown قبل از ready → `CORE_INVALID_STATE`.
- shutdown: معکوس ترتیب init؛ خطای هر ماژول `CORE_MODULE_SHUTDOWN_FAILED` ولی ادامه برای بقیه (بهترین تلاش). خروجی، آرایهٔ خطاهاست.

### رویدادها (`src/core/contracts/events.ts`, `src/core/events/event-bus.ts`)

| رویداد | payload |
|---|---|
| `core:state-changed` | `{ previous, next }` |
| `core:module-registered` | `{ moduleId, dependencies }` |
| `core:module-state-changed` | `{ moduleId, previous, next }` |
| `core:error` | `LauncherError` |

- اشتراک‌ها `unsubscribe` برمی‌گردانند؛ حذف اشتراک هنگام emit امن است (نسخهٔ کپی لیست شنونده‌ها).
- خطای یک listener با `onEventError` (تزریقی) گزارش می‌شود و emit بقیه را متوقف نمی‌کند.

## ۲. خطا (`src/core/errors/launcher-error.ts`)

- `LauncherError` زیر `Error` با فیلدهای `code: ErrorCode` ، `details?` ، `cause?`.
- کدها union type بسته‌اند (فهرست کامل در فایل): CORE_* / PROFILE_* / VERSION_* / RUNTIME_* / JVM_CONFIG_INVALID / DEVICE_INFO_UNAVAILABLE / PLATFORM_CAPABILITY_UNAVAILABLE / STORAGE_* .
- `makeValidationError(field, message)` برای خطاهای فرم/فیلدی (ValidationErrors) که با `Result` برمی‌گردند.
- «خطای ناشناخته» هرگز بلعیده نمی‌شود: init ماژول wrap می‌شود (`cause`)، خطاهای listener جداگانه گزارش می‌شوند.

## ۳. Result و انواع مشترک (`src/shared/types.ts`)

- `Result<T, E> = { ok: true; value: T } | { ok: false; error: E }` با کمک‌های `ok/err/unwrapOr`.
- `Available<T>`: `{ available: true; value: T } | { available: false; reason: UnavailableReason }` با `available()/unavailable()/isAvailable()/unwrapOrAvailable()`.
- `JsonValue` + `isJsonValue` (type guard واقعی، نه type assertion) + `cloneJson` (کپی عمیق ایزوله).

## ۴. برنامهٔ پرتاب (`src/core/launch/launch-plan.ts`)

- `LAUNCH_STAGES` (۷ مرحله): `validate-profile → resolve-version → select-runtime → configure-jvm → load-native-libraries → init-graphics → start-process`.
- `buildLaunchPlan(deps, input)` خروجی `LaunchPlan` می‌دهد: `{ profile, runtime, versionChain, jvmArgs, stages, warnings }`.
- **فقط طرح است؛ هیچ مرحله‌ای اجرا نمی‌شود.** ساخت JVM args از `deps.buildJvmArgs` تزریقی است (DI) تا هسته به ماژول runtime وابسته نشود.
- سیاست حافظه: `DEFAULT_JVM_MIN_MEMORY_MB = 256` کف پیش‌فرض -Xms و سقف آن، حافظهٔ پروفایل است.
- خطاهای ورودی: `ValidationError[]` (مثلاً زنجیرهٔ خالی، ناهمخوانی `chain` با `profile.versionId`).

## ۵. ذخیره‌سازی (`src/contracts/storage.ts`, `src/storage/memory-store.ts`)

- قرارداد `KeyValueStore`: `get/set/delete/keys` روی `JsonValue`.
- **Dependency Inversion اجباری:** `LauncherCore` فقط به قرارداد وابسته است؛ `storage` یک ورودیِ **لازم** (`required`) است و هیچ پیاده‌سازی‌ای در هسته ساخته نمی‌شود. انتخاب پیاده‌سازی (فعلاً `InMemoryKeyValueStore`) فقط در **Composition Root** (`src/services/launcherCore.ts`) انجام می‌شود. این قاعده با تست معماری (اسکن import های `launcher-core.ts`) و تست رفتاری (اجرای کامل چرخهٔ حیات روی یک `KeyValueStore` سفارشی) محافظت می‌شود.
- پیاده‌سازی فعلی `InMemoryKeyValueStore`: کپی عمیق در ورود/خروج (ایزوله از mutation بیرونی)، ردِ مقدار غیر JSON با `STORAGE_INVALID_VALUE`.
- **آینده:** adapter پایدار (AsyncStorage/فایل) بدون تغییر ماژول‌ها؛ اکنون عمداً اضافه نشده تا dependency بومی جدید بی‌جهت اضافه نشود.

## ۶. Bootstrap کنترلر (`src/services/bootstrap.ts`)

- ماشین حالت framework-free برای راه‌اندازی هسته از UI: `loading → ready | failed` با اشتراک listener.
- `start()` حداکثر یک بار اجرا می‌شود (idempotent)؛ `retry()` بازیابی کنترل‌شده است (هستهٔ fail-fast بازیابی‌ناپذیر است → تلاش تازه روی instance تازه از راه `retryBootstrapLauncherCore`).
- **قرارداد سخت‌گیرانه:** هیچ Promise خروجی reject نمی‌شود؛ هر خطا (نتیجهٔ `err` یا exception غیرمنتظره) به state `failed` + فراخوانی `onError` (پیش‌فرض `console.error`) تبدیل می‌شود. خطای listenerها نیز جداگانه گزارش می‌شود.
- UI فقط به این کنترلر وصل است: پیام خطای کوچک با دکمهٔ Retry در حالت `failed` (تغییر UI حداقلی)؛ مسیرهای موفق/شکست/Retry با تست‌های واقعی (هستهٔ واقعی + ماژول واقعیِ شکست‌خورده) پوشش داده شده‌اند.

## ۷. ProfileManager (`src/modules/profiles/`)

- `validateProfile(unknown) → Result<Profile, ValidationError[]>`: همهٔ خطاهای فیلدی یک‌جا؛ فیلدهای ناشناخته نادیده (سازگاری رو به جلو)؛ نام trim و حداکثر ۴۸؛ شناسه slug؛ حافظه ۲۵۶–۸۱۹۲ (ثابت‌های نام‌دار)؛ preset/loader بازه‌دار.
- `ProfileManager(storage)`: `create/get/list/update/remove`. شناسه immutable در update؛ remove idempotent؛ ورودی‌های ذخیره‌شدهٔ نامعتبر هنگام خواندن نادیده گرفته می‌شوند (هرگز به‌صورت پروفایل جعلی ظاهر نمی‌شوند).

## ۸. تست‌ها

- همهٔ منطق‌های بالا تست منفی/لبه دارند (۱۰۶ تست، ۱۹ فایل): گذار نامعتبر، init شکست‌خورده، حلقهٔ وابستگی، shutdown دومرحله‌ای، مقدار صفر واقعی در برابر unavailable، مرزهای حافظه، تشخیص حلقهٔ inheritance و … .
- تست یکپارچگی (`src/core/application/integration.test.ts`) ماژول‌های واقعی را از راه هسته بالا می‌آورد و رفتار end-to-end را بدون UI بررسی می‌کند.
