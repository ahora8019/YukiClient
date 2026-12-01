# راهبرد یکپارچگی Android — v0.3 و بعد

> وضعیت فعلی: **قرارداد و طراحی**. هیچ کد Kotlin/JNI در v0.3 اجرا نشده؛ Adapter بومی Android کار آینده است. این سند مرزهای فنی را روشن می‌کند.

## ۱. نقشهٔ لایه‌ها در Android

```
React Native (JS)  ──  src/services/launcherCore.ts (composition root)
        │
        ▼ (قرارداد PlatformAdapter / BridgeMessage)
┌───────────────────────────────────────────┐
│  Native Module آینده (Kotlin)              │
│  • PlatformAdapter: اطلاعات دستگاه/GPU/JVM │
│  • DeviceCollector: جمع‌آوری سخت‌افزار       │
│  • (آینده) فرآیند JVM — خارج از scope فعلی   │
└───────────────────────────────────────────┘
        │ JNI / TurboModule
        ▼
هستهٔ Android (Kotlin) + پلتفرم (API 24+ …)
```

## ۲. Kotlin یا Java؟

**تصمیم: Kotlin.** دلایل:
- پشتیبانی رسمی Android و سازگاری با پروژه‌های Expo prebuild (Gradle KTS).
- ایمنی null و مختصر بودن برای لایهٔ adapter.
- Java فقط در مرزهای اجباری (JVM invocation آینده) دیده می‌شود.

## ۳. New Architecture / TurboModules

- Expo SDK 54 از New Architecture پشتیبانی می‌کند؛ برای این milestone هیچ TurboModule‌ای لازم نبود.
- **آینده:** یک TurboModule با نام `SakuraPlatform` (interface هم‌شکل `PlatformMessage` در `src/bridge/messages.ts`) — envelope از قبل طراحی و تست شده.
- اگر New Architecture در دستگاه هدف پایدار نبود، fallback به Native Module کلاسیک همان interface را نگه می‌دارد.

## ۴. مرز JNI

- هر فراخوانی بومی از راه `PlatformAdapter` انجام می‌شود؛ کد مشترک (`src/core`, `src/modules`) هیچ وابستگی به JNI/Android ندارد.
- اطلاعات سخت‌افزاری (CPU cores، RAM، GPU renderer) از `android.os.Build`، `ActivityManager`، `Configuration` و (برای GPU) `GLES20.glGetString` خوانده می‌شود؛ هر فیلدی که قابل خواندن نبود `unavailable('not-collected')` است.
- تشخیص JVM: جست‌وجوی نصب‌های Java از مسیرهای شناخته‌شدهٔ Android/Termux نیست؛ تا پیش از design مستقل Runtime Manager، فقط «فهرست خالی = هیچ runtime شناسایی‌نشده» گزارش می‌شود (صداقت).

## ۵. Rust — داوری برای این milestone

**در v0.3 crate خالی ساخته نمی‌شود** (طبق scope). ناحیه‌های کاندید برای آینده (فقط طراحی):
1. **پردازش metadata/manifest و resolve وابستگی‌ها** — منطق خالص، سرعت بالا، تست‌پذیر.
2. **هستهٔ Performance Engine** (نمونه‌برداری frame-time، آمار) — کم‌هزینه روی thread بومی.
3. **checksum/استخراج فایل‌ها** هنگام نصب (خارج از scope فعلی).

توجیه تأخیر: در v0.3 منطق TypeScript خالص است و مزیت Rust فقط در بارهای کاری متمرکز معنا پیدا می‌کند؛ افزودن زودهنگام toolchain هزینهٔ ساخت/CI را بدون سود می‌افزاید.

## ۶. ریسک‌های فنی Android

| ریسک | اثر | کاهش |
|---|---|---|
| تغییر رفتار prebuild با آپدیت Expo | شکست build بومی | قفل نسخه‌ها؛ CI ساخت APK (android-apk.yml) |
| مصرف حافظهٔ دستگاه‌های پایین‌رده (Galaxy A11، Redmi Note 8، Redmi 13C) | کندی/kill | state سبک JS، بدون service پس‌زمینه در v0.3، اندازه‌گیری در milestone بعد |
| پایداری New Architecture روی دستگاه‌های قدیمی | خرابی native | fallback Native Module با همان interface |
| خطای دسترسی به اطلاعات سخت‌افزار (برخی ROMها) | دادهٔ ناقص | مدل `Available<T>` — نمایش صادقانه به‌جای مقدار جعلی |

## ۷. جریان آیندهٔ اجرای JVM (طراحی — اجرا‌نشده)

1. Runtime Manager نصب‌های Java را detect می‌کند (interfaceها آماده).
2. Version Manager وابستگی‌های کتابخانه/asset را از metadata رسمی resolve می‌کند (قراردادها آماده).
3. لایهٔ Kotlin فرآیند JVM را با args خروجی `buildJvmArgs` اجرا می‌کند (خارج از v0.3).
