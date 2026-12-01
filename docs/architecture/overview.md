# معماری کلی SakuraCraft — نسخه v0.3 «Core Foundation»

> وضعیت: پیاده‌سازی‌شده به‌صورت TypeScript با بیش از ۱۰۶ تست واحد. هیچ بخشی از زنجیرهٔ اجرای Minecraft در این نسخه وجود ندارد.

## ۱. هدف معماری

SakuraCraft یک لانچر چندسکویی Minecraft Java Edition است (Android در اولویت، iOS در آینده). اصل بنیادین معماری:

**موتور اجرا (execution engine) از UI جداست.** لایهٔ React Native هیچ‌وقت مستقیماً JVM، فایل‌های بازی یا APIهای بومی را صدا نمی‌زند؛ همهٔ تعامل‌ها از راه «هستهٔ لانچر» و قراردادهای typed می‌گذرد.

## ۲. لایه‌بندی

```
┌───────────────────────────────────────────────────────────┐
│  UI (React Native / Expo) — src/components, src/screens    │
│  وضعیت UI فقط: src/state — هیچ وابستگی به جزئیات اجرا      │
└──────────────────────────┬────────────────────────────────┘
                           │ یک نقطهٔ ترکیب: src/services/launcherCore.ts
┌──────────────────────────▼────────────────────────────────┐
│  هستهٔ لانچر — src/core                                     │
│  • چرخهٔ حیات ماژول‌ها (وابستگی، init، shutdown)             │
│  • خطای متمرکز (LauncherError) + رویدادهای typed (EventBus)  │
│  • برنامهٔ پرتاب (LaunchPlan) — فقط برنامه‌ریزی، بدون اجرا   │
└──────┬──────────────────────────────────────┬─────────────┘
       │ قراردادها (src/contracts)              │
┌──────▼──────────────┐  ┌────────────────────▼─────────────┐
│ ماژول‌های دامنه       │  │ Adapter لایهٔ بومی (آینده)        │
│ src/modules/*        │  │ src/platform/js-adapter.ts (فعلی)│
│ profiles/versions/   │  │ Android: Kotlin — iOS: Swift      │
│ runtime/devices/     │  │ (در v0.3 فقط قرارداد + fallback)  │
│ performance          │  └──────────────────────────────────┘
└──────────────────────┘
       │
┌──────▼──────────────────────────────────────┐
│ زیرساخت مشترک: src/shared, src/storage,      │
│ src/bridge (قرارداد پل ارتباطی آینده)         │
└─────────────────────────────────────────────┘
```

## ۳. جهت وابستگی‌ها (Dependency Inversion)

- `src/contracts/` فقط نوع است (type-only) — هیچ کد اجرایی ندارد.
- `src/core/` هرگز به `src/modules/` وابسته نیست؛ ماژول‌ها از راه interface ثبت می‌شوند.
- ساخت args جاوا (buildJvmArgs) به `LaunchPlanDeps` **تزریق** می‌شود (Dependency Injection) تا هسته به ماژول runtime وابسته نشود.
- ذخیره‌سازی (KeyValueStore) **حتماً** تزریقی است (required)؛ انتخاب پیاده‌سازی فقط در Composition Root (`src/services/launcherCore.ts`) — هسته هرگز پیاده‌سازی نمی‌سازد (تست‌شده با تست معماری و تست Store سفارشی).
- Adapter بومی از interface `PlatformAdapter` پیروی می‌کند؛ کد مشترک هیچ فرض Android ندارد.

## ۴. جریان داده (خلاصه)

1. **UI → هسته:** اپ هنگام بالا آمدن `bootstrapLauncherCore()` را صدا می‌زند (idempotent). ثبت ماژول‌ها → init به ترتیب وابستگی → آماده.
2. **اعتبارسنجی پروفایل:** ورودی خام → `validateProfile` → خطاهای فیلدی → ذخیره از راه ProfileManager در KeyValueStore.
3. **برنامهٔ پرتاب:** پروفایل + زنجیرهٔ نسخه + runtime → `buildLaunchPlan` → `LaunchPlan` (مراحل هفت‌گانه به‌صورت طرح؛ **اجرا نمی‌شود**).
4. **رویدادها:** هسته وضعیت‌ها و خطاها را روی `EventBus<CoreEventMap>` منتشر می‌کند (`core:state-changed`, `core:module-registered`, `core:module-state-changed`, `core:error`).

جزئیات کامل در [core-design.md](./core-design.md) و قرارداد ماژول‌ها در [module-contracts.md](./module-contracts.md).

## ۵. چرخهٔ حیات (خلاصه)

- هسته: `created → initializing → ready | failed` و `ready → stopping → stopped`.
- ماژول: `registered → initializing → ready` ، `initializing → failed` ، `ready → stopped`.
- init وابستگی‌ها با الگوریتم Kahn (پایدار نسبت به ترتیب ثبت)؛ خطای init = توقف ماژول‌های آماده (معکوس) + وضعیت failed.
- shutdown معکوس ترتیب init؛ خطای هر ماژول منجر به CORE_MODULE_SHUTDOWN_FAILED می‌شود ولی shutdown بقیه ادامه می‌یابد.

## ۶. مدیریت خطا

همهٔ خطاها `LauncherError` با `code` از فهرست `ErrorCode` هستند: CORE_* ، PROFILE_NOT_FOUND، VERSION_*، RUNTIME_*، JVM_CONFIG_INVALID، PLATFORM_CAPABILITY_UNAVAILABLE و … . خطاها هرگز رشتهٔ خام نیستند؛ `details` ساخت‌یافته و `cause` برای error wrapping.

## ۷. سیاست صداقت (honesty policy)

- هر دادهٔ سخت‌افزاری که هنوز جمع‌آوری نشده `unavailable('not-collected')` است — نه صفر، نه مقدار ساختگی.
- `Available<T>` در [src/shared/types.ts](../../src/shared/types.ts) «دادهٔ موجود» را از «عدم دسترس» تفکیک می‌کند (مثلاً freeMemoryMb=0 واقعی با uncollected فرق دارد).
- Adapter جاوااسکریپتی فعلی (`JsPlatformAdapter`) عمداً همه‌چیز را not-collected برمی‌گرداند؛ این fallback مستند است، نه منبع ساختگی سخت‌افزار.

## ۸. تصمیم‌های کلیدی v0.3

| تصمیم | چرا |
|---|---|
| قراردادهای دامنه در `src/contracts/` (type-only) | جلوگیری از وابستگی معکوس core → modules |
| تست‌ها کنار کد (`*.test.ts`) | کشف سریع، همراهی تست و تغییر |
| jest + ts-jest با tsconfig.test مستقل | پایهٔ Expo با ts-jest ناسازگار است (module: preserve) |
| ذخیره‌سازی InMemory فعلاً | بدون افزودن dependency بومی در این milestone؛ adapter پایدار بعداً drop-in |
| LaunchPlan بدون اجرا | ممنوعیت اجرای Minecraft در v0.3 — طرح، نه ادعا |
| رویدادها generic با EventBus | ارتباط شل‌بافته، قابل تست، بدون state سراسری اضافی |
