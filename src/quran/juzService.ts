/**
 * 📚 juzService — يحسب رقم الجزء لأي سورة وآية
 * البيانات ثابتة ومأخوذة من المصحف الشريف (مصحف المدينة المنورة)
 * كل سجل يقول: من أي سورة وآية يبدأ هذا الجزء
 */

export interface JuzBoundary {
  juz: number;         // رقم الجزء (1-30)
  surahId: number;     // بداية الجزء: رقم السورة
  verseStart: number;  // بداية الجزء: رقم الآية
}

/** جدول أوائل الأجزاء الثلاثين */
export const JUZ_BOUNDARIES: JuzBoundary[] = [
  { juz: 1,  surahId: 1,   verseStart: 1   },
  { juz: 2,  surahId: 2,   verseStart: 142 },
  { juz: 3,  surahId: 2,   verseStart: 253 },
  { juz: 4,  surahId: 3,   verseStart: 92  },
  { juz: 5,  surahId: 4,   verseStart: 24  },
  { juz: 6,  surahId: 4,   verseStart: 148 },
  { juz: 7,  surahId: 5,   verseStart: 82  },
  { juz: 8,  surahId: 6,   verseStart: 111 },
  { juz: 9,  surahId: 7,   verseStart: 88  },
  { juz: 10, surahId: 8,   verseStart: 41  },
  { juz: 11, surahId: 9,   verseStart: 93  },
  { juz: 12, surahId: 11,  verseStart: 6   },
  { juz: 13, surahId: 12,  verseStart: 53  },
  { juz: 14, surahId: 15,  verseStart: 1   },
  { juz: 15, surahId: 17,  verseStart: 1   },
  { juz: 16, surahId: 18,  verseStart: 75  },
  { juz: 17, surahId: 21,  verseStart: 1   },
  { juz: 18, surahId: 23,  verseStart: 1   },
  { juz: 19, surahId: 25,  verseStart: 21  },
  { juz: 20, surahId: 27,  verseStart: 56  },
  { juz: 21, surahId: 29,  verseStart: 46  },
  { juz: 22, surahId: 33,  verseStart: 31  },
  { juz: 23, surahId: 36,  verseStart: 28  },
  { juz: 24, surahId: 39,  verseStart: 32  },
  { juz: 25, surahId: 41,  verseStart: 47  },
  { juz: 26, surahId: 46,  verseStart: 1   },
  { juz: 27, surahId: 51,  verseStart: 31  },
  { juz: 28, surahId: 58,  verseStart: 1   },
  { juz: 29, surahId: 67,  verseStart: 1   },
  { juz: 30, surahId: 78,  verseStart: 1   },
];

/**
 * يرجع رقم الجزء للسورة والآية المعطاة
 * مثال: getJuzForVerse(3, 1) → 3  (سورة آل عمران من الجزء الثالث)
 */
export function getJuzForVerse(surahId: number, verseNumber: number): number {
  let currentJuz = 1;
  for (const boundary of JUZ_BOUNDARIES) {
    if (
      boundary.surahId < surahId ||
      (boundary.surahId === surahId && boundary.verseStart <= verseNumber)
    ) {
      currentJuz = boundary.juz;
    } else {
      break;
    }
  }
  return currentJuz;
}

/**
 * يرجع الجزء الغالب لسورة كاملة
 * (نستخدم الآية الأولى كمرجع)
 */
export function getPrimaryJuzForSurah(surahId: number): number {
  return getJuzForVerse(surahId, 1);
}
