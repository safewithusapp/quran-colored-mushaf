import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import quranData from '@/data/quran-uthmani.json';
import ColorPickerSheet from '@/components/ColorPickerSheet';
import {
  getAllHighlightsForSurah,
  setVerseHighlight,
} from '@/utils/storage';
import { APP_COLORS } from '@/theme/colors';

interface Verse {
  v: number;
  text: string;
}
interface SurahData {
  id: number;
  name: string;
  total_verses: number;
  verses: Verse[];
}

const QURAN = quranData as unknown as Record<string, SurahData>;

// 📖 شاشة قراءة السورة — كل آية تقدر تضغط عليها وتلوّنها بأي لون
// الحروف نفسها ما تتغير أبدًا، التلوين خلفية بس (مثل القلم الفسفوري)
export default function SurahReaderScreen() {
  const route = useRoute<any>();
  const { surahId, scrollToVerse } = route.params ?? {};
  const surah = QURAN[String(surahId)];

  const [highlights, setHighlights] = useState<Record<number, string>>({});
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    getAllHighlightsForSurah(surahId, surah.total_verses).then(setHighlights);
  }, [surahId]);

  useEffect(() => {
    if (scrollToVerse) {
      setTimeout(() => {
        const index = surah.verses.findIndex((v) => v.v === scrollToVerse);
        if (index >= 0) {
          listRef.current?.scrollToIndex({ index, animated: true });
        }
      }, 300);
    }
  }, [scrollToVerse]);

  const handlePick = useCallback(
    async (color: string) => {
      if (selectedVerse === null) return;
      await setVerseHighlight(surahId, selectedVerse, color);
      setHighlights((prev) => ({ ...prev, [selectedVerse]: color }));
      setSelectedVerse(null);
    },
    [selectedVerse, surahId]
  );

  const handleClear = useCallback(async () => {
    if (selectedVerse === null) return;
    await setVerseHighlight(surahId, selectedVerse, null);
    setHighlights((prev) => {
      const next = { ...prev };
      delete next[selectedVerse];
      return next;
    });
    setSelectedVerse(null);
  }, [selectedVerse, surahId]);

  return (
    <View style={styles.container}>
      <Text style={styles.surahTitle}>سورة {surah.name}</Text>

      <FlatList
        ref={listRef}
        data={surah.verses}
        keyExtractor={(item) => String(item.v)}
        getItemLayout={undefined}
        onScrollToIndexFailed={() => {}}
        contentContainerStyle={styles.pageContent}
        renderItem={({ item }) => {
          const color = highlights[item.v];
          return (
            <Pressable
              onPress={() => setSelectedVerse(item.v)}
              style={[
                styles.verseWrap,
                color ? { backgroundColor: color } : null,
              ]}
            >
              <Text style={styles.verseText}>
                {item.text}
                <Text style={styles.verseNumber}> ﴿{item.v}﴾</Text>
              </Text>
            </Pressable>
          );
        }}
      />

      {selectedVerse !== null && (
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
  pageContent: {
    padding: 16,
  },
  verseWrap: {
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  verseText: {
    fontSize: 24,
    lineHeight: 46,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: APP_COLORS.textDark,
    fontFamily: Platform.OS === 'ios' ? 'Damascus' : undefined,
  },
  verseNumber: {
    fontSize: 16,
    color: APP_COLORS.gold,
  },
});
