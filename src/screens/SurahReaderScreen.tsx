/**
 * 📖 SurahReaderScreen — شاشة قراءة المصحف الملوّن
 *
 * الشكل البصري: مثل مصحف المدينة المطبوع
 * ═══════════════════════════════════════
 *  [← رجوع]  آل عمران  │  الجزء الثالث
 * ───────────────────────────────────────
 * ┌─────────────────────────────────────┐
 * │         سُورَةُ آلِ عِمْرَان          │
 * │       مدنية • 200 آية • رقم 3       │
 * └─────────────────────────────────────┘
 *
 *   بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
 *
 *  ﻧﺺ اﻵﻳﺎت ﺑﺸﻜﻞ ﻣﺘﻮاﺻﻞ ﻣﻊ ارقام ﻣﺰﺧﺮﻓﺔ...
 *
 * ───────────────────────────────────────
 *        ﴾  ٥٠  ﴿
 * ───────────────────────────────────────
 *  [› السابقة]   3/7   [التالية ‹]
 *
 * المميزات:
 * - WebView حقيقي (مكتبة quran-madina-html) لعرض النص بخط المدينة الأصيل
 * - تظليل الآيات بألوان (AsyncStorage)
 * - حساب الجزء تلقائياً
 * - تنقل بين الصفحات بأزرار (أو سحب Swipe)
 * - 🚫 بدون مشغّل صوت أو بحث متقدم أو قاعدة بيانات (في هذه المرحلة)
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  FlatList,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import chapters from '@/data/chapters.json';
import MushafPage from '@/components/mushaf/MushafPage';
import ColorPickerSheet from '@/components/common/ColorPickerSheet';
import { ReaderHeader, PageFooter, SurahTitleFrame, PageNavigator } from '@/components/reader';
import { loadSurahHighlights, saveHighlight, clearHighlight } from '@/services/highlightService';
import { getPrimaryJuzForSurah } from '@/services/juzService';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/navigation/AppNavigator';

// ═══════════════════════════════
// أنواع البيانات
// ═══════════════════════════════

interface Chapter {
  id: number;
  name: string;
  transliteration: string;
  type: string;         // 'meccan' | 'medinan'
  total_verses: number;
}

const CHAPTERS = chapters as Chapter[];
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ═══════════════════════════════
// حساب الصفحات — كل سورة تتوزع على أكثر من صفحة حسب طولها
// quran-madina-html تقبل page (رقم الصفحة ١-٦٠٤) أو sura (رقم السورة)
// نستخدم sura مباشرة ونترك المكتبة تقرر الصفحات
// لكننا نوفر تنقلاً بالأزرار بين صفحات الجزء — هنا نعرف عدد صفحات كل سورة
// ═══════════════════════════════

/**
 * يحسب عدد الصفحات التقريبي لسورة معينة بناءً على عدد الآيات
 * هذا تقدير مبسّط — المصحف الحقيقي يحسبها بالسطور
 * متوسط الآيات في الصفحة ≈ 15 آية
 */
function estimatePagesForSurah(totalVerses: number): number {
  return Math.max(1, Math.ceil(totalVerses / 15));
}

// ═══════════════════════════════
// الشاشة الرئيسية
// ═══════════════════════════════

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function SurahReaderScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<any>();
  const theme = useTheme();
  const { colors } = theme;

  // ───── بيانات السورة ─────
  const { surahId = 1, scrollToVerse } = route.params ?? {};
  const surah = CHAPTERS.find((c) => c.id === surahId)!;
  const juzNumber = getPrimaryJuzForSurah(surahId);
  const totalPages = estimatePagesForSurah(surah.total_verses);

  // ───── الحالة ─────
  const [highlights, setHighlights] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<{ sura: number; aya: number } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // للانتقال المباشر إلى آية معينة (من «آية اليوم»)
  const [showingOnlyVerse, setShowingOnlyVerse] = useState<boolean>(!!scrollToVerse);

  // ───── تحميل البيانات ─────
  useEffect(() => {
    loadSurahHighlights(surahId).then(setHighlights);
  }, [surahId]);

  // ───── تنقل بين الصفحات ─────
  const flatListRef = useRef<FlatList>(null);

  const goToPage = useCallback((pageIndex: number) => {
    setCurrentPage(pageIndex + 1);
    flatListRef.current?.scrollToIndex({ index: pageIndex, animated: true });
  }, []);

  const handlePrev = useCallback(() => {
    if (currentPage > 1) goToPage(currentPage - 2);
  }, [currentPage, goToPage]);

  const handleNext = useCallback(() => {
    if (currentPage < totalPages) goToPage(currentPage);
  }, [currentPage, totalPages, goToPage]);

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      setCurrentPage(page + 1);
    },
    []
  );

  // ───── التظليل ─────
  const handleRequestColor = useCallback((sura: number, aya: number) => {
    setSelected({ sura, aya });
  }, []);

  const handlePick = useCallback(
    async (color: string) => {
      if (!selected) return;
      const updated = await saveHighlight(selected.sura, selected.aya, color);
      setHighlights(updated);
      setSelected(null);
    },
    [selected]
  );

  const handleClear = useCallback(async () => {
    if (!selected) return;
    const updated = await clearHighlight(selected.sura, selected.aya);
    setHighlights(updated);
    setSelected(null);
  }, [selected]);

  // ───── بناء قائمة الصفحات للـ FlatList ─────
  // كل «صفحة» في الـ FlatList هي نافذة من الآيات
  const VERSES_PER_PAGE = 15;

  interface PageItem {
    key: string;
    pageIndex: number;
    startVerse: number;
    endVerse: number;
  }

  const pageItems: PageItem[] = Array.from({ length: totalPages }, (_, i) => ({
    key: String(i),
    pageIndex: i,
    startVerse: i * VERSES_PER_PAGE + 1,
    endVerse: Math.min((i + 1) * VERSES_PER_PAGE, surah.total_verses),
  }));

  // ───── رندر الصفحة ─────
  const renderPage = useCallback(
    ({ item }: { item: PageItem }) => {
      const isFirst = item.pageIndex === 0;
      return (
        <View style={[styles.pageContainer, { width: SCREEN_WIDTH, backgroundColor: colors.backgroundLight }]}>
          <ScrollView
            style={styles.pageScroll}
            contentContainerStyle={styles.pageScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* إطار عنوان السورة — يظهر فقط في الصفحة الأولى */}
            {isFirst && (
              <SurahTitleFrame
                surahName={surah.name}
                surahNumber={surah.id}
                verseCount={surah.total_verses}
                surahType={surah.type}
              />
            )}

            {/* صفحة المصحف الحقيقي عبر WebView */}
            <MushafPage
              sura={surahId}
              aya={
                showingOnlyVerse && scrollToVerse
                  ? String(scrollToVerse)
                  : undefined
              }
              textColor={colors.textDark}
              backgroundColor={colors.backgroundLight}
              highlightColors={highlights}
              onRequestColor={handleRequestColor}
            />

            {/* رقم الصفحة */}
            <PageFooter pageNumber={item.pageIndex + 1} />
          </ScrollView>
        </View>
      );
    },
    [surah, surahId, colors, highlights, handleRequestColor, showingOnlyVerse, scrollToVerse]
  );

  // ═══════════════════════════════════════
  // الواجهة الكاملة
  // ═══════════════════════════════════════
  return (
    <View style={[styles.root, { backgroundColor: colors.backgroundLight }]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.backgroundCard}
        translucent={false}
      />

      {/* الرأس */}
      <ReaderHeader
        surahName={surah.name}
        juzNumber={juzNumber}
        onBack={() => navigation.goBack()}
      />

      {/* رابط «عرض السورة كاملة» لما يجي المستخدم من «آية اليوم» */}
      {showingOnlyVerse && (
        <View style={[styles.showAllBanner, { backgroundColor: colors.pressed, borderBottomColor: colors.cardBorder }]}>
          <View />
          <View
            style={styles.showAllBtn}
          >
          </View>
        </View>
      )}

      {/* صفحات المصحف — FlatList أفقية بالسحب Swipe */}
      <FlatList
        ref={flatListRef}
        data={pageItems}
        renderItem={renderPage}
        keyExtractor={(item: PageItem) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={(_data: ArrayLike<PageItem> | null | undefined, index: number) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
        initialScrollIndex={0}
        style={styles.flatList}
        decelerationRate="fast"
        snapToAlignment="start"
      />

      {/* أزرار التنقل — تظهر إذا السورة أكثر من صفحة */}
      <PageNavigator
        canGoPrev={currentPage > 1}
        canGoNext={currentPage < totalPages}
        onPrev={handlePrev}
        onNext={handleNext}
        currentPage={currentPage}
        totalPages={totalPages}
      />

      {/* لوحة اختيار الألوان */}
      {selected !== null && (
        <ColorPickerSheet onPick={handlePick} onClear={handleClear} />
      )}
    </View>
  );
}

// ═══════════════════════════════
// الأنماط
// ═══════════════════════════════

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  showAllBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  showAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  flatList: {
    flex: 1,
  },
  pageContainer: {
    flex: 1,
  },
  pageScroll: {
    flex: 1,
  },
  pageScrollContent: {
    paddingBottom: 16,
  },
});
