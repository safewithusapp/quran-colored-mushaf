/**
 * 🎨 HighlightsScreen — «آياتي الملوّنة»
 *
 *  [الكل] [🟡] [🟢] [🔵] ...     ← تصفية حسب اللون (الألوان المستخدمة فقط)
 *  ┃ البقرة · آية ٢٥٥ · صفحة ٤٢
 *  ┃ ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ...   ← اضغط: يفتح المصحف على الآية
 *
 * النص من quran-text.json المفحوص، والألوان من جوال المستخدم فقط.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ListRenderItemInfo } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { loadAllHighlights, buildHighlightList, HighlightItem } from '@/store/highlightService';
import { getChapter, getVerse } from '@/quran/verseService';
import { getPageForVerse } from '@/quran/pageService';
import { QURAN_FONT, toArabicNumerals } from '@/theme/fonts';
import { HIGHLIGHT_PALETTE, AppColorsType } from '@/theme/colors';
import { useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';
import type { RootStackParamList } from '@/navigation/AppNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
const isValidVerse = (s: number, v: number) => getVerse(s, v) !== undefined;

export default function HighlightsScreen() {
  const styles = useThemedStyles(makeStyles);
  const navigation = useNavigation<NavProp>();
  const [items, setItems] = useState<HighlightItem[] | null>(null);
  const [filter, setFilter] = useState<string | null>(null);

  // تتحدث كل ما رجعنا للشاشة (لو لوّن أو مسح لون في المصحف)
  useFocusEffect(
    useCallback(() => {
      loadAllHighlights().then((map) => setItems(buildHighlightList(map, isValidVerse)));
    }, []),
  );

  // الألوان المستخدمة فعلًا، بنفس ترتيب لوحة الألوان
  const usedColors = useMemo(() => {
    const used = new Set((items ?? []).map((x) => x.color.toUpperCase()));
    const ordered: string[] = HIGHLIGHT_PALETTE.filter((c) => used.has(c.toUpperCase()));
    used.forEach((c) => { if (!ordered.some((o) => o.toUpperCase() === c)) ordered.push(c); });
    return ordered;
  }, [items]);

  const shown = useMemo(
    () => (items ?? []).filter((x) => !filter || x.color.toUpperCase() === filter.toUpperCase()),
    [items, filter],
  );

  const renderItem = ({ item }: ListRenderItemInfo<HighlightItem>) => {
    const verse = getVerse(item.surahId, item.verse);
    return (
      <Pressable
        style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.rowPressed]}
        onPress={() => navigation.navigate('SurahReader', { surahId: item.surahId, scrollToVerse: item.verse })}
      >
        <View style={[styles.swatchBar, { backgroundColor: item.color }]} />
        <View style={styles.rowBody}>
          <Text style={styles.meta}>
            {getChapter(item.surahId)?.name} · آية {toArabicNumerals(item.verse)} · صفحة{' '}
            {toArabicNumerals(getPageForVerse(item.surahId, item.verse))}
          </Text>
          <Text style={styles.verse} numberOfLines={3}>
            {verse?.t}
          </Text>
        </View>
      </Pressable>
    );
  };

  if (items === null) return <View style={styles.container} />;

  if (items.length === 0) {
    return (
      <View style={[styles.container, styles.empty]}>
        <Text style={styles.emptyIcon}>🎨</Text>
        <Text style={styles.emptyTitle}>ما لوّنت أي آية بعد</Text>
        <Text style={styles.emptyText}>افتح المصحف، اضغط على أي آية، ثم «لوّن الآية 🎨»، وتلقاها هنا.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        <Pressable onPress={() => setFilter(null)} style={[styles.chip, !filter && styles.chipActive]}>
          <Text style={styles.chipText}>الكل ({toArabicNumerals(items.length)})</Text>
        </Pressable>
        {usedColors.map((c) => (
          <Pressable
            key={c}
            onPress={() => setFilter(filter === c ? null : c)}
            accessibilityLabel="تصفية حسب اللون"
            style={[styles.colorChip, { backgroundColor: c }, filter === c && styles.colorChipActive]}
          />
        ))}
      </View>

      <FlatList
        data={shown}
        keyExtractor={(x) => `${x.surahId}:${x.verse}`}
        renderItem={renderItem}
        initialNumToRender={15}
      />
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.backgroundLight },
  chips: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.separator,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.inputBorder,
  },
  chipActive: { borderColor: c.gold, backgroundColor: c.selected },
  chipText: { fontSize: FONT_SIZE.sm, color: c.textDark },
  colorChip: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  colorChipActive: { borderColor: c.textDark },
  row: {
    flexDirection: 'row-reverse',
    backgroundColor: c.backgroundCard,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.separator,
  },
  rowPressed: { backgroundColor: c.pressed },
  swatchBar: { width: 6 },
  rowBody: { flex: 1, paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg },
  meta: { textAlign: 'right', fontSize: FONT_SIZE.xs, color: c.goldDark, fontWeight: FONT_WEIGHT.medium },
  verse: {
    fontFamily: QURAN_FONT,
    fontSize: FONT_SIZE.lg,
    lineHeight: 36,
    color: c.textVerse,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: SPACING.xs,
  },
  empty: { alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  emptyIcon: { fontSize: 44, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: c.textDark, marginBottom: SPACING.sm },
  emptyText: { fontSize: FONT_SIZE.md, color: c.textMedium, textAlign: 'center', lineHeight: 26 },
});
