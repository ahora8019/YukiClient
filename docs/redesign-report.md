# گزارش مأموریت بازطراحی UI/UX — SakuraCraft v0.2.0

تاریخ: ۱ دسامبر ۲۰۲۶ · شاخه: `arena/277c0106-sakuracraft` · PR: شماره ۳

> این گزارش فقط ادعاهای واقعاً تأییدشده را مطرح می‌کند. هیچ تست دستگاه واقعی انجام نشده و هیچ قابلیت اجرای Minecraft پیاده‌سازی نشده است.

---

## ۱. بازرسی اولیه مخزن

- `main` فقط README دارد؛ کار واقعی روی شاخه این جلسه (`arena/277c0106-sakuracraft`) متمرکز است که پیش‌تر محتوای PR #1 و PR #2 را بدون بازنویسی در خود دارد (PR #3 باز است).
- **PR #4** (`fix/android-js-bundle-apk`) که روی همین شاخه ساخته شده بود، خطای APK دیباگ (بدون JS bundle) را با `assembleRelease` اصلاح می‌کرد. CI آن سبز بود؛ طبق طراحی خودش («برای ادغام در PR اصلی پس از تأیید») با `cherry-pick` در شاخه من ادغام شد و کار آن حفظ گردید. PR #4 اکنون از نظر محتوا اضافی است و می‌تواند بسته شود (تصمیم با شما).
- نکته محیطی: در ابتدای این جلسه، تاریخچه git محلی بازنشانی شده بود؛ با `git fetch` و `reset --hard` به وضعیت push‌شده بازیابی شد و هیچ کاری از دست نرفت.
- وابستگی‌های جدید قبل از نصب، با `node_modules/expo/bundledNativeModules.json` (منبع آفلاین نسخه‌های سازگار Expo SDK 54) تطبیق داده شدند و پلاگین babel کارها (`react-native-worklets/plugin`) به‌صورت خودکار توسط `babel-preset-expo@54.0.12` تأیید شد.

## ۲. تصمیم‌های معماری (مهم)

| تصمیم | توضیح |
|---|---|
| حفظ معماری فنی | سرویس‌ها، مدل capabilities و ساختار کلی حفظ شدند؛ بازطراحی در لایه UI انجام شد |
| ناوبری ۴ تب + زیرصفحه | تب‌های اصلی **Home / Versions / Profiles / Settings** مطابق مأموریت؛ صفحات **Library و Device** حذف نشدند و از Home به‌صورت overlay با دکمه Back در دسترس‌اند (کار سالم قبلی دور ریخته نشد) |
| بدون react-navigation | ناوبری سبک فعلی با انیمیشن Reanimated گسترش یافت؛ بدون ۵ وابستگی اضافه، مناسب دستگاه ضعیف |
| وابستگی‌های جدید (۴+۱) | `react-native-reanimated@4.1.7` + `react-native-worklets@0.5.1` (موشن روی UI thread)، `react-native-safe-area-context` (حاشیه امن واقعی زیر edge-to-edge)، `expo-linear-gradient` (گرادیان ظریف hero/دکمه)، `@expo/vector-icons` (آیکون‌های Ionicons به‌جای گلیف متنی) |
| تم اکنت زنده | سه تم **Sakura / Fuji / Mizu** با بازتعریف اکنت در Settings — تغییر واقعی و زنده ظاهر (بدون فیک) |
| Reduce Motion | هم از تنظیم سیستم (`AccessibilityInfo`) و هم سوئیچ Settings؛ تمام انیمیشن‌ها با آن غیرفعال می‌شوند |
| صداقت داده | داده نمونه فقط در `src/services/sampleData.ts` با برچسب **SAMPLE** در UI؛ وضعیت‌های `not-connected` برای runtime/نسخه‌ها/پروفایل/دستگاه؛ دکمه PLAY عمداً غیرفعال با دلیل صادقانه |
| State | `src/state/AppProvider.tsx` — کاهنده تایپ‌شده در حافظه نشست (بدون persistence؛ صادقانه در UI اعلام شده) |
| اسکرول اصولی | FlatList برای فهرست‌های نسخه‌ها/پروفایل‌ها به‌عنوان ریشه صفحه (بدون تودرتوی VirtualizedList) |

## ۳. صفحات پیاده‌سازی‌شده

- **Home:** هویت ساکورا، hero با گرادیان ظریف، نسخه انتخاب‌شده + دکمه Change، دکمه PLAY (غیرفعال/صادق)، وضعیت runtime، خلاصه دستگاه (StatTileها با «—» صادق)، پروفایل فعال، Recent Activity (نمونه برچسب‌دار)، میان‌برهای Library/Device.
- **Versions:** جستجوی زنده روی کاتالوگ نمونه، چیپ فیلتر (All/Release/Modded/Snapshot)، کارت نسخه با نشانگرهای وضعیت (SELECTED/SAMPLE/نوع/NOT INSTALLED)، پنل Add Version صادق، بخش Mod Loader (Fabric/Forge/NeoForge/Quilt با وضعیت PLANNED).
- **Profiles:** کارت پروفایل با اطلاعات نسخه، کنترل تخصیص حافظه (۵۱۲MB تا ۳GB) به‌صورت SegmentedControl متحرک، نشان ACTIVE، توضیح صادق «اعمال وقتی runtime وصل شود».
- **Settings:** تم اکنت زنده (۳ سواچ رنگی)، Reduce Motion، پیش‌تنظیم Performance، حساسیت و مقیاس کنترل، نوتیفیکیشن‌ها، Reset Session State (واقعاً کار می‌کند)، About با نسخه 0.2.0 و برچسب‌های صداقت.
- **Library / Device:** زیرصفحه‌های بازطراحی‌شده با ساختار آماده سرویس‌ها و حالت‌های صادق.

## ۴. سیستم طراحی و موشن

- توکن‌ها (`src/theme/tokens.ts`): پالت خنثی سرمه‌ای، رنگ‌های وضعیت (success/warning/danger/info)، مقیاس تایپوگرافی ۸ سطحی، فاصله‌گذاری ۴-pixel، گردی گوشه‌ها، تایمینگ/اسپرینگ موشن، عمق نرم (بدون blur/سایه سنگین — طبق الزام عملکردی).
- پریمیتیوها (`src/components/ui/`): `Button` (primary گرادیانی/secondary/ghost با فیدبک فشار روی UI thread)، `Panel`، `StatusBadge` (۷ نوع معنایی)، `SectionHeader`، `SegmentedControl` (نشانگر متحرک)، `StatTile`، `ListRow`، `SwitchRow`، `AppIcon`.
- موشن (`src/motion/motion.ts`): `usePressScale` و `useAnimatedOffset` با احترام کامل به Reduce Motion؛ بدون هیچ انیمیشن مداوم (باتری/CPU).

## ۵. فایل‌های تغییریافته

**جدید:** `src/theme/{tokens,themes}.ts` · `src/state/AppProvider.tsx` · `src/services/sampleData.ts` · `src/motion/motion.ts` · `src/components/ui/{AppIcon,Panel,Button,StatusBadge,SectionHeader,SegmentedControl,StatTile,ListRow,SwitchRow}.tsx` · `src/screens/{VersionsScreen,ProfilesScreen,SettingsScreen,LibraryScreen,DeviceScreen}.tsx` · `docs/redesign-report.md` (این سند)

**بازطراحی‌شده:** `App.tsx` · `src/screens/HomeScreen.tsx` · `src/components/{TopBar,TabBar,QuickCard,FeatureState}.tsx` · `src/navigation/tabs.ts` · `src/services/capabilities.ts` · `src/theme/tokens.ts` · `README.md` · `package.json` · `app.json` · `package-lock.json`

**حذف‌شده:** `src/screens/PlaceholderScreen.tsx` (با صفحات واقعی جایگزین شد؛ منطق صادق آن در `FeatureState` حفظ است — در تاریخچه git موجود)

**ادغام‌شده:** فیکس workflow APK از PR #4 (کامیت cherry-pick‌شده).

## ۶. نتایج تأیید (واقعاً اجراشده)

| بررسی | نتیجه |
|---|---|
| `npm run typecheck` (strict) | ✅ پاس |
| `npx expo export --platform android` | ✅ پاس (باندل Hermes ۳.۳MB) |
| `npx expo export --platform ios` | ✅ پاس |
| `git diff --check` | ✅ پاس |
| CI روی PR #3 (قبلی) | ✅ typecheck و ساخت APK مستقل (assembleRelease) |

**انجام‌نشده (ادعا نمی‌شود):** تست روی دستگاه واقعی، نصب APK روی گوشی، ساخت/امضای iOS، تست screen reader، اجرای runtime بازی.

## ۷. اسکرین‌شات‌ها

در این محیط مفسر/شبیه‌ساز/دستگاه در دسترس نیست و تولید اسکرین‌شات واقعی ممکن نشد (تصویرسازی هوش مصنوعی جایگزین نشده تا چیزی جعلی ارائه نشود). راه‌های مشاهده واقعی:
1. روی گوشی: `npm install` سپس `npx expo start` و اسکن QR با **Expo Go**.
2. APK مستقل از artifact گیت‌اکشن‌های PR (ساخت `assembleRelease` با JS bundle).

## ۸. محدودیت‌های شناخته‌شده

- تنظیمات و انتخاب‌ها فقط در نشست جاری زنده‌اند (persistence با سرویس تنظیمات می‌آید).
- داده‌های نسخه/پروفایل/فعالیت نمونه‌اند و همیشه برچسب SAMPLE دارند.
- رفتار native ماژول‌های جدید (safe-area، گرادیان، فونت آیکون‌ها) فقط تا سطح export تأیید شده؛ نیازمند تست دستگاه.
- فونت سیستمی استفاده شده (بدون فونت سفارشی) — برای صرفه‌جویی در حجم و ریسک.
- `expo-status-bar` اکنون واقعاً استفاده می‌شود؛ هیچ blur/گلاس استفاده نشده (عمدی).

## ۹. پیشنهادهای بعدی

1. تست دستگاهی روی Redmi 13C / Note 8 / Galaxy A11 (دستگاه‌های هدف) + بررسی Dynamic Type و screen reader.
2. اتصال سرویس‌های واقعی از طریق قراردادهای `capabilities`/`sampleData` (جایگزینی نمونه‌ها با Adapterها).
3. persistence تنظیمات (Settings service) + ذخیره پروفایل‌ها.
4. فونت اختصاصی تایپوگرافی در صورت تأیید بودجه حجم.
5. تست‌های کامپوننت (jest-expo + testing-library) و lint در مرحله Verification.
