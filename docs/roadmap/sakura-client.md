# نقشهٔ راه Sakura Client — پس از مأموریت «Corrective Fixes + Device Compatibility Analyzer»

## آنچه در این مأموریت تحویل شد

- سه اصلاح فنی (bootstrap onError، Reduce Motion، هم‌سازی نسخه) با تست.
- Device Compatibility Analyzer عملیاتی: Provider قابل تزریق، موتور تحلیل مستقل از UI، صفحهٔ اختصاصی.
- بنیاد Cross-Platform: سند معماری `sakura-client-architecture.md` + تست‌های استقلال هسته از پلتفرم.
- Branding: نام نمایشی «Sakura Client».

## موارد خارج از محدوده — ثبت‌شده برای آینده (طبق scope مأموریت)

| مورد | چه زمانی |
|---|---|
| پیاده‌سازی کامل Java Runtime (detect/Install/remove واقعی) | مأموریت Runtime Services |
| اجرای واقعی Minecraft و زنجیرهٔ کامل پرتاب | پس از Runtime Services + design امنیتی |
| ساخت In-Game Client (HUD، ماژول‌های درون‌بازی) | پس از Engine + طراحی Injection |
| ماژول‌های PvP (FPS/CPS/Ping، Keystrokes، Armor Status، Crosshair، Zoom، Toggle Sprint) | همراه In-Game Client |
| ساخت Windows Desktop Application | اولین مأموریت دسکتاپ پس از انتشار موبایل |
| پیاده‌سازی کامل iOS Runtime | پس از تعیین تکلیف سیاست JIT/App Store |
| Performance Engine زنده (FPS/thermal/memory) | پس از baseline benchmark واقعی روی دستگاه‌های هدف |
| Adapter بومی جمع‌آوری سخت‌افزار (Kotlin/Swift — CPU/RAM/GPU) | مأموریت Device Adapter (نیازمند فاز بومی) |
| احراز هویت رسمی Microsoft | مأموریت Auth (محصولی) |

## پیشنهاد مأموریت بعدی

**«Native Device Adapter + Runtime Services»** — پیاده‌سازی adapter بومی Android برای جمع‌آوری CPU/RAM/GPU (تکمیل داده‌های Unknown در Analyzer) و detect واقعی Java Runtime. شاخهٔ پیشنهادی: `feat/native-device-adapter-v0.5` (با رعایت محدودیت شاخهٔ جلسهٔ Arena گزارش‌شده).

## نکتهٔ جریان کاری

محدودیت محیط Arena (شاخهٔ ثابت جلسه) باعث شد این مأموریت نیز روی `arena/277c0106-sakuracraft` و PR #۳ مشترک بنشیند؛ از مأموریت بعدی حتماً شاخهٔ اختصاصی (ساخته‌شده خارج از جلسه یا در ابتدای جلسهٔ جدید) استفاده شود.
