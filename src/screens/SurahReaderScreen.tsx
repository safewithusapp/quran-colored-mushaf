import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import chapters from '@/data/chapters.json';
import MushafPage from '@/components/MushafPage';
import ColorPickerSheet from '@/components/ColorPickerSheet';
import {
  getAllHighlightsForSurahAsMap,
  setVerseHighlight,
} from '@/utils/storage';
import { APP_COLORS } from '@/theme/colors';

interface Chapter {
  id: number;
  name: string;
  total_verses: number;
}
const CHAPTERS = chapters as Chapter[];

// 📖 شاشة قراءة السورة — نفس شكل وتخطيط مصحف المدينة المطبوع الحقيقي
// (سطر بسطر، صفحة بصفحة، بالخط والزخرفة الأصلية) عبر مكتبة quran-madina-html
export default function SurahReaderScreen() {
  const route = useRoute<any>();
  const { surahId, scrollToVerse } = route.params ?? {};
  const surah = CHAPTERS.find((c) => c.id === surahId)!;

  const [highlights, setHighlights] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<{ sura: number; aya: number } | null>(
    null
  );
  // لما تيجي من «آية اليوم» نعرض نفس الآية بسياقها الحقيقي من الصفحة، بدل السورة كاملة
  const [showingOnlyVerse, setShowingOnlyVerse] = useState<boolean>(!!scrollToVerse);

  useEffect(() => {
    getAllHighlightsForSurahAsMap(surahId).then(setHighlights);
  }, [surahId]);

  const handleRequestColor = useCallback((sura: number, aya: number) => {
    setSelected({ sura, aya });
  }, []);

  const handlePick = useCallback(
    async (color: string) => {
      if (!selected) return;
      await setVerseHighlight(selected.sura, selected.aya, color);
      setHighlights((prev) => ({
        ...prev,
        [`${selected.sura}:${selected.aya}`]: color,
      }));
      setSelected(null);
    },
    [selected]
  );

  const handleClear = useCallback(async () => {
    if (!selected) return;
    await setVerseHighlight(selected.sura, selected.aya, null);
    setHighlights((prev) => {
      const next = { ...prev };
      delete next[`${selected.sura}:${selected.aya}`];
      return next;
    });
    setSelected(null);
  }, [selected]);

  return (
    <View style={styles.container}>
      <Text style={styles.surahTitle}>سورة {surah.name}</Text>

      {showingOnlyVerse && (
        <Text
          style={styles.showAllLink}
          onPress={() => setShowingOnlyVerse(false)}
        >
          📖 عرض السورة كاملة
        </Text>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <MushafPage
          sura={surahId}
          aya={showingOnlyVerse ? String(scrollToVerse) : undefined}
          textColor={APP_COLORS.textDark}
          highlightColors={highlights}
          onRequestColor={handleRequestColor}
        />
      </ScrollView>

      {selected !== null && (
        <ColorPickerSheet onPick={handlePick} onClear={handleClear} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.backgroundLight,
  },
  surahTitle: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: APP_COLORS.background,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.cardBorder,
  },
  scrollContent: {
    padding: 12,
  },
  showAllLink: {
    textAlign: 'center',
    color: APP_COLORS.gold,
    paddingVertical: 8,
    fontSize: 14,
  },
});
