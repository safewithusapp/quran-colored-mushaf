# 🗺️ خريطة مشروع القرآن الكريم — المصحف الملوّن

> **آخر تحديث:** ديسمبر 2026  
> **المكدس:** Expo + React Native + TypeScript  
> **المبدأ:** لا تعقيد مبكر — كل مكتبة لها سبب واضح

---

## 📦 المكتبات المستخدمة (فقط ما هو ضروري)

| المكتبة | لماذا؟ | الثقل |
|---------|--------|-------|
| `expo ~52` | يشغّل التطبيق على iOS وAndroid والويب | الأساس |
| `react-native 0.76` | يبني الواجهات | الأساس |
| `@react-navigation/native-stack` | التنقل بين الشاشات | خفيف |
| `@react-native-async-storage` | يحفظ التظليل محلياً | خفيف |
| `react-native-webview` | يعرض المصحف الحقيقي (HTML) | ضروري |
| `expo-notifications` | إشعار آية اليوم | ضروري |

> ⚠️ **لا توجد مكتبات UI ثقيلة** مثل NativeBase أو Paper — كل شيء مبني من الصفر باستخدام StyleSheet

---

## 🗂️ شجرة المشروع الكاملة

```
📁 quran-colored-mushaf
├── 📄 App.tsx                    ← نقطة الدخول الوحيدة
├── 📄 package.json               ← المكتبات (6 فقط + أدوات)
├── 📄 tsconfig.json              ← TypeScript strict + مسار @/
│
└── 📁 src/                       ← كل الكود هنا
    │
    ├── 📁 navigation/
    │   └── 📄 AppNavigator.tsx   ← ربط الشاشات الثلاث بالتنقل
    │
    ├── 📁 screens/               ← الشاشات (ما يراه المستخدم)
    │   ├── 📄 HomeScreen.tsx     ← الصفحة الرئيسية
    │   ├── 📄 SurahListScreen.tsx← فهرس ١١٤ سورة + بحث + تبويبات
    │   ├── 📄 SurahReaderScreen  ← قارئ المصحف الملوّن
    │   └── 📄 index.ts           ← barrel export
    │
    ├── 📁 components/            ← مكونات قابلة لإعادة الاستخدام
    │   ├── 📁 common/
    │   │   └── 📄 ColorPickerSheet.tsx  ← لوحة ألوان التظليل
    │   ├── 📁 modals/
    │   │   └── 📄 DailyVerseModal.tsx   ← نافذة آية اليوم
    │   ├── 📁 mushaf/
    │   │   ├── 📄 MushafPage.tsx        ← عارض المصحف (موبايل)
    │   │   ├── 📄 MushafPage.web.tsx    ← عارض المصحف (ويب)
    │   │   └── 📄 useMushafPageState.ts ← منطق الحالة المشتركة
    │   ├── 📁 reader/                   ← مكونات خاصة بشاشة القارئ
    │   │   ├── 📄 ReaderHeader.tsx      ← رأس الصفحة (جزء + سورة + زر رجوع)
    │   │   ├── 📄 PageFooter.tsx        ← رقم الصفحة بالأرقام العربية
    │   │   ├── 📄 SurahTitleFrame.tsx   ← الإطار الزخرفي الذهبي لاسم السورة
    │   │   ├── 📄 PageNavigator.tsx     ← أزرار التنقل بين الصفحات
    │   │   └── 📄 index.ts             ← barrel export
    │   └── 📄 index.ts           ← barrel export للكل
    │
    ├── 📁 services/              ← طبقة الأعمال (بين الشاشات والبيانات)
    │   ├── 📄 highlightService.ts← حفظ وتحميل ألوان التظليل
    │   ├── 📄 verseService.ts    ← جلب آيات وسور من JSON
    │   ├── 📄 juzService.ts      ← يحسب رقم الجزء لأي سورة وآية
    │   └── 📄 index.ts
    │
    ├── 📁 theme/                 ← نظام الثيم الكامل
    │   ├── 📄 colors.ts          ← ألوان فاتحة + داكنة + تظليل
    │   ├── 📄 spacing.ts         ← مسافات ثابتة (xs → xxxl)
    │   ├── 📄 typography.ts      ← خطوط عربية + أنماط جاهزة
    │   ├── 📄 useTheme.ts        ← هوك مركزي للثيم
    │   └── 📄 index.ts
    │
    ├── 📁 utils/                 ← أدوات مساعدة
    │   ├── 📄 storage.ts         ← AsyncStorage wrapper
    │   ├── 📄 dailyVerse.ts      ← منطق اختيار آية اليوم
    │   ├── 📄 notifications.ts   ← جدولة إشعار يومي
    │   └── 📄 index.ts
    │
    ├── 📁 data/                  ← البيانات الثابتة
    │   ├── 📄 chapters.json      ← معلومات ١١٤ سورة
    │   ├── 📄 all-verses.json    ← جميع الآيات (٦٢٣٦)
    │   ├── 📄 quran-uthmani.json ← نص المصحف العثماني
    │   └── 📄 mockData.ts        ← بيانات تجريبية للشاشات
    │
    └── 📁 mushaf/
        └── 📄 hostPage.ts        ← صفحة HTML للمصحف الحقيقي
```

---

## 🧠 شرح كل ملف بجملة واحدة

### 🚪 نقطة الدخول
- `App.tsx` → يفتح التطبيق ويهيّئ الإشعارات والتنقل

### 🧭 التنقل
- `AppNavigator.tsx` → يربط الشاشات الثلاث: Home → SurahList → SurahReader

### 🖥️ الشاشات
- `HomeScreen` → بسملة + إحصائيات + زر المصحف + وصول سريع لـ ٨ سور
- `SurahListScreen` → قائمة بـ ١١٤ سورة + بحث + تبويبات (الكل/مكية/مدنية)
- `SurahReaderScreen` → يعرض صفحات المصحف بـ FlatList أفقية + رأس + إطار سورة + تظليل + تنقل

### 🧩 المكونات
- `ColorPickerSheet` → درج يظهر من الأسفل لاختيار لون التظليل
- `DailyVerseModal` → نافذة منبثقة تعرض آية عشوائية مع زر المشاركة
- `MushafPage` → يعرض صفحة المصحف عبر WebView (الموبايل)
- `MushafPage.web` → نفسه لكن عبر iframe (الويب)
- `useMushafPageState` → يحتوي منطق الحالة المشتركة بين النسختين

### ⚙️ الخدمات
- `highlightService` → يحفظ ويحمل ألوان التظليل لكل آية (عبر AsyncStorage)
- `verseService` → يجلب آيات وسور محددة من ملفات JSON
- `juzService` → يرجع رقم الجزء لأي سورة وآية (جدول أوائل الأجزاء الثلاثين)

### 🎨 الثيم
- `colors.ts` → ٢٠ لون للوضع الفاتح + ٢٠ للوضع الداكن (جاهز ومعطّل)
- `spacing.ts` → أرقام ثابتة بدل ما تكتب 16 في كل مكان
- `typography.ts` → خطوط عربية سليمة + lineHeight مناسب للتشكيل
- `useTheme.ts` → هوك يرجع كل الثيم من مكان واحد

### 🛠️ الأدوات
- `storage.ts` → يبسّط استخدام AsyncStorage
- `dailyVerse.ts` → يختار آية مختلفة كل يوم ويحفظها محلياً
- `notifications.ts` → يجدول إشعار آية اليوم مرة واحدة في الصباح

### 📊 البيانات
- `chapters.json` → ١١٤ سورة (id, name, type, total_verses)
- `all-verses.json` → ٦٢٣٦ آية مع رقم السورة والآية
- `quran-uthmani.json` → النص الكامل للمصحف
- `mockData.ts` → بيانات تجريبية (إحصائيات + سور مميزة + أجزاء)

---

## 🚫 ما لن نضيفه قبل الحاجة الحقيقية

| الشيء | البديل الحالي |
|-------|--------------|
| Redux / Zustand | useState + useEffect كافٍ |
| React Query | fetch مباشر من JSON |
| مكتبة UI (NativeBase, Paper) | StyleSheet مدمج |
| مكتبة animation | transform + opacity البسيطة |
| Backend / API | JSON محلي |
| مكتبة icons | إيموجي مباشرة في النص |
