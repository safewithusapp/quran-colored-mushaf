// 🧪 بيانات تجريبية — سهلة الاستبدال بأي API حقيقي لاحقاً
// كل شيء في مكان واحد، غيّر هنا وتتغير كل الشاشات

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📊 إحصائيات الصفحة الرئيسية
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const MOCK_STATS = {
  totalSurahs:   114,
  totalVerses:   6236,
  totalPages:    604,
  totalJuz:      30,
} as const;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ⭐ السور المميزة (للعرض السريع في الصفحة الرئيسية)
// استبدلها بـ "آخر ما قرأت" أو "المفضلة" لاحقاً
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export interface QuickAccessSurah {
  id:           number;
  name:         string;
  totalVerses:  number;
  emoji:        string;  // للتمييز البصري السريع
}

export const QUICK_ACCESS_SURAHS: QuickAccessSurah[] = [
  { id: 1,   name: 'الفاتحة',  totalVerses: 7,   emoji: '🌟' },
  { id: 2,   name: 'البقرة',   totalVerses: 286, emoji: '📖' },
  { id: 18,  name: 'الكهف',    totalVerses: 110, emoji: '🏔️' },
  { id: 36,  name: 'يس',       totalVerses: 83,  emoji: '💚' },
  { id: 55,  name: 'الرحمن',   totalVerses: 78,  emoji: '✨' },
  { id: 67,  name: 'الملك',    totalVerses: 30,  emoji: '👑' },
  { id: 112, name: 'الإخلاص',  totalVerses: 4,   emoji: '☝️' },
  { id: 114, name: 'الناس',    totalVerses: 6,   emoji: '🤲' },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔖 الأجزاء (للتصفح السريع)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export interface JuzInfo {
  number:     number;
  name:       string;   // اسم الجزء (أول كلمة فيه)
  startSurah: number;
  startVerse: number;
}

// أول 5 أجزاء — أضف الباقي لاحقاً أو اجلبها من JSON
export const MOCK_JUZ_LIST: JuzInfo[] = [
  { number: 1,  name: 'الم',       startSurah: 1,  startVerse: 1 },
  { number: 2,  name: 'سيقول',     startSurah: 2,  startVerse: 142 },
  { number: 3,  name: 'تلك',       startSurah: 2,  startVerse: 253 },
  { number: 4,  name: 'لن تنالوا', startSurah: 3,  startVerse: 92 },
  { number: 5,  name: 'والمحصنات', startSurah: 4,  startVerse: 24 },
  { number: 6,  name: 'لا يحب',    startSurah: 4,  startVerse: 148 },
  { number: 7,  name: 'وإذا سمعوا',startSurah: 5,  startVerse: 82 },
  { number: 8,  name: 'ولو أننا',  startSurah: 6,  startVerse: 111 },
  { number: 9,  name: 'قال الملأ', startSurah: 7,  startVerse: 88 },
  { number: 10, name: 'واعلموا',   startSurah: 8,  startVerse: 41 },
];
