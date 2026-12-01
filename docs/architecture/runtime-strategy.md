# راهبرد Runtime و اجرای آیندهٔ JVM — v0.3

> این سند **راهبرد آینده** است. هیچ نصب/اجرای JVM در v0.3 وجود ندارد و هیچ عملکرد جعلی در کد نیست.

## ۱. وضعیت فعلی (پیاده‌سازی‌شده)

- قرارداد `JavaRuntimeInfo`: `id, majorVersion, vendor, architecture, source ('bundled' | 'system' | 'user-provided' | 'unknown')`.
- `isRuntimeCompatible(runtime, requirement)`: قانون خالص — حداقل major و حداکثر اختیاری.
- `selectRuntime(runtimes, requirement)`: انتخاب قطعی — ترجیح major مطلوب، سپس منبع bundled، سپس کمترین major کافی، سپس `id` (tie-break).
- `validateJvmConfig` / `buildJvmArgs`: بازهٔ حافظه ۶۴–۸۱۹۲ (ثابت‌های نام‌دار)؛ `buildJvmArgs` روی ورودی نامعتبر `LauncherError('JVM_CONFIG_INVALID')` پرتاب می‌کند.
- RuntimeModule فهرست runtimeهای شناسایی‌شده را نگه می‌دارد؛ فهرست خالی = «هیچ runtime شناسایی‌نشده» (نه «موجود ولی صفر»).

## ۲. قراردادهای طراحی‌شده برای آینده (interface، بدون اجرا)

```ts
interface RuntimeProvider {
  detectRuntimes(): Promise<readonly JavaRuntimeInfo[]>;      // اسکن نصب‌ها (بومی)
  installRuntime(spec: RuntimeSpec): Promise<Result<InstalledRuntime, LauncherError>>;
  removeRuntime(id: string): Promise<Result<void, LauncherError>>;
}
```
- مسئولیت‌ها: تشخیص، نصب، حذف، به‌روزرسانی مسیرها، اعتبارسنجی یکپارچگی (checksum) — همه **جدا** از اجرای بازی.
- سازگاری نسخه: مدل `RuntimeRequirement` فعلاً major-range است؛ محدودیت‌های دقیق mod loader (مثلاً «دقیقاً Java 21 برای برخی نسخه‌های NeoForge») با min===max مدل می‌شود.

## ۳. راهبرد اجرای JVM (آینده — طراحی‌شده)

1. **جدا بودن فرآیند:** JVM هرگز درون پروسهٔ React Native اجرا نمی‌شود؛ لایهٔ Kotlin فرآیند جدا می‌سازد (sandbox، امکان kill، مدیریت log).
2. **ساخت فرمان:** خروجی `buildJvmArgs` + classpath از Version Manager + natives از Device Profiler → فهرست argv کامل.
3. **نقاط ریسک:**
   - دستگاه‌های arm64 با 2GB RAM (A11) — فشار حافظه و OOM؛ سقف Xmx در profile.
   - کتابخانه‌های natives (LWJGL) متناسب با ABI؛ ناسازگاری = crash.
   - مسیرهای فایل scoped storage در Android 10+؛ باید از طریق storage adapter حل شود.
   - پایداری خروجی `java -version` بین vendorها متفاوت؛ parsing باید tolerant و تست‌شده باشد.
4. **امنیت:** هیچ فرمان shell مونتاژ نمی‌شود (فقط exec مستقیم argv)؛ ورودی‌های کاربر (extraArgs) همیشه اعتبارسنجی می‌شوند.

## ۴. Rust — نواحی کاندید (فقط طراحی، بدون crate)

| ناحیه | چرا ممکن است مفید باشد | وضعیت |
|---|---|---|
| resolve وابستگی + metadata | گراف بزرگ، منطق خالص | تأخیر به v0.5+ با توجیه: منطق فعلی TS کافی است |
| Performance Engine | نمونه‌برداری کم‌هزینه روی thread بومی | تأخیر؛ ابتدا baseline اندازه‌گیری لازم است |
| checksum/install pipeline | I/O سنگین | خارج از scope تا طراحی Version Manager کامل |

**تصمیم v0.3:** هیچ crate خالی ساخته نشد — افزودن toolchain بدون بار کاری واقعی، هزینهٔ بدون سود است (مطابق scope).

## ۵. پیشنهاد آینده برای benchmark (دستگاه‌های هدف، نه ادعا)

الگوی تست آینده روی Galaxy A11 / Redmi Note 8 / Redmi 13C: زمان cold start هسته، حافظهٔ JS پس از init، زمان validate هزار پروفایل. این‌ها در v0.3 اجرا نشده‌اند و هیچ عددی در اسناد به‌عنوان اندازه‌گیری واقعی ادعا نمی‌شود.
