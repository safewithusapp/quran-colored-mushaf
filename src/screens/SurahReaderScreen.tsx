/**
 * 📖 SurahReaderScreen — شاشة قراءة المصحف الملوّن
 *
 * الشكل البصري:
 * ═══════════════════════════════════════════════
 *  [← رجوع]  آل عمران  │  الجزء الثالث
 * ───────────────────────────────────────────────
 * ┌───────────────────────────────────────────┐
 * │           سُورَةُ آلِ عِمْرَان              │
 * │         مدنية • 200 آية • رقم 3           │
 * └───────────────────────────────────────────┘
 *   بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ ﴿١﴾ الٓمٓ ﴿٢﴾ ...
 * ───────────────────────────────────────────────
 *        ﴾  ١  ﴿
 * ───────────────────────────────────────────────
 *  [› السابقة]   1/14   [التالية ‹]
 *
 * المصدر:  src/quran/data/quran-text.json (6236 آية حقيقية)
 * التنقل:  FlatList أفقي، 15 آية / صفحة
 * التظليل: Pressable على كل آية → ColorPickerSheet
 * 🚫      بدون WebView أو مشغّل صوت في هذه المرحلة
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  ScrollView,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { getChapter, getChapterVerses } from '@/quran/verseService';
import type { VerseRecord } from '@/quran/verseService';
import ColorPickerSheet from '@/parts/ColorPickerSheet';
import ReaderHeader from '@/parts/ReaderHeader';
import PageFooter from '@/parts/PageFooter';
import SurahTitleFrame from '@/parts/SurahTitleFrame';
import PageNavigator from '@/parts/PageNavigator';
import VerseText from '@/parts/VerseText';
import type { HighlightColors } from '@/parts/VerseText';
import Basmala from '@/parts/Basmala';
import { loadSurahHighlights, saveHighlight, clearHighlight } from '@/store/highlightService';
import { getPrimaryJuzForSurah } from '@/quran/juzService';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/navigation/AppNavigator';

// ═══════════════════════════════
// الثوابت
// ═══════════════════════════════

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const VERSES_PER_PAGE = 15; // عدد الآيات في كل صفحة

// ═══════════════════════════════
// هيكل صفحة واحدة
// ═══════════════════════════════

interface PageItem {
  key: string;
  pageIndex: number;
  verses: VerseRecord[];
}

// ═══════════════════════════════
// الشاشة الرئيسية
// ═══════════════════════════════

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function SurahReaderScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<any>();
  const { colors } = useTheme();

  // ───── بيانات السورة ─────
  const { surahId = 1 } = route.params ?? {};
  const surah = getChapter(surahId);
  const allVerses = getChapterVerses(surahId);

  // في حال لم تُوجد السورة (خطأ في المعامل)
  const surahName = surah?.name ?? '---';
  const surahType = surah?.type ?? 'meccan';
  const totalVerses = surah?.total_verses ?? allVerses.length;
  const totalPages = Math.max(1, Math.ceil(totalVerses / VERSES_PER_PAGE));
  const juzNumber = getPrimaryJuzForSurah(surahId);

  // ───── الحالة ─────
  const [highlights, setHighlights] = useState<HighlightColors>({});
  const [selected, setSelected] = useState<{ sura: number; aya: number } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // ───── تحميل التظليلات المحفوظة ─────
  useEffect(() => {
    loadSurahHighlights(surahId).then(setHighlights);
  }, [surahId]);

  // ───── تنقل بين الصفحات ─────
  const flatListRef = useRef<FlatList<PageItem>>(null);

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
    [],
  );

  // ───── التظليل ─────
  const handleVersePress = useCallback(
    (verseNum: number) => {
      setSelected({ sura: surahId, aya: verseNum });
    },
    [surahId],
  );

  const handlePick = useCallback(
    async (color: string) => {
      if (!selected) return;
      const updated = await saveHighlight(selected.sura, selected.aya, color);
      setHighlights(updated);
      setSelected(null);
    },
    [selected],
  );

  const handleClear = useCallback(async () => {
    if (!selected) return;
    const updated = await clearHighlight(selected.sura, selected.aya);
    setHighlights(updated);
    setSelected(null);
  }, [selected]);

  // ───── بناء صفحات الـ FlatList ─────
  // نقسّم الآيات إلى مجموعات 15 آية لكل صفحة
  const pageItems: PageItem[] = Array.from({ length: totalPages }, (_, i) => ({
    key: String(i),
    pageIndex: i,
    verses: allVerses.slice(i * VERSES_PER_PAGE, (i + 1) * VERSES_PER_PAGE),
  }));

  // ───── رندر صفحة واحدة ─────
  const renderPage = useCallback(
    ({ item }: { item: PageItem }) => {
      const isFirst = item.pageIndex === 0;
      // الآية المختارة حالياً لهذه الصفحة
      const selectedVerseNum =
        selected?.sura === surahId ? selected.aya : null;

      return (
        <View
          style={[
            styles.pageContainer,
            { width: SCREEN_WIDTH, backgroundColor: colors.backgroundLight },
          ]}
        >
          {/* ✨ خط ذهبي علوي — مثل إطار المصحف */}
          <View style={[styles.goldLine, { backgroundColor: colors.gold }]} />

          <ScrollView
            style={styles.pageScroll}
            contentContainerStyle={styles.pageScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* إطار عنوان السورة + البسملة — في الصفحة الأولى فقط */}
            {isFirst && (
              <>
                <SurahTitleFrame
                  surahName={surahName}
                  surahNumber={surahId}
                  verseCount={totalVerses}
                  surahType={surahType}
                />
                <Basmala surahId={surahId} />
              </>
            )}

            {/* نص الآيات الحقيقي من quran-text.json */}
            <VerseText
              verses={item.verses}
              surahId={surahId}
              highlightColors={highlights}
              selectedVerseNum={selectedVerseNum}
              onVersePress={handleVersePress}
            />

            {/* رقم الصفحة */}
            <PageFooter pageNumber={item.pageIndex + 1} />
          </ScrollView>
        </View>
      );
    },
    [
      surah, surahId, surahName, surahType, totalVerses,
      colors, highlights, selected, handleVersePress,
    ],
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

      {/* الرأس — اسم السورة + الجزء + زر الرجوع */}
      <ReaderHeader
        surahName={surahName}
        juzNumber={juzNumber}
        onBack={() => navigation.goBack()}
      />

      {/* صفحات المصحف — FlatList أفقية بالسحب */}
      <FlatList<PageItem>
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

      {/* لوحة اختيار الألوان — تظهر عند الضغط على آية */}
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
  flatList: {
    flex: 1,
  },
  pageContainer: {
    flex: 1,
  },
  goldLine: {
    height: 2,           // خط ذهبي رفيع مثل المصحف 📖
    marginHorizontal: 20,
    borderRadius: 1,
    opacity: 0.6,
  },
  pageScroll: {
    flex: 1,
  },
  pageScrollContent: {
    paddingBottom: 16,
  },
});
