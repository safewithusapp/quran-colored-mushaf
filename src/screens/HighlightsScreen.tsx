/**
 * 🎨 HighlightsScreen — «آياتي»: ثلاث تبويبات
 *   🎨 الملوّنة  → كل الآيات الملوّنة مع تصفية حسب اللون
 *   📝 ملاحظاتي → كل الملاحظات المكتوبة على الآيات
 *   📑 العلامات → الآيات اللي حطيت عليها علامة (حسب السورة، أو الأحدث أولًا)
 *
 * كل قائمة مقسّمة تحت اسم السورة: «📖 البقرة (٣)»، والسور بترتيب المصحف.
 *
 *  [الكل] [🟡] [🟢] [🔵] ...     ← تصفية حسب اللون (الألوان المستخدمة فقط)
 *  ┃ البقرة · آية ٢٥٥ · صفحة ٤٢
 *  ┃ ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ...   ← اضغط: يفتح المصحف على الآية
 *
 * النص من quran-text.json المفحوص، والألوان من جوال المستخدم فقط.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, SectionList, Pressable, StyleSheet, ListRenderItemInfo } from 'react-native';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { loadAllHighlights, buildHighlightList, HighlightItem } from '@/store/highlightService';
import { getAllNotes, VerseNote } from '@/store/notesService';
import { getAllBookmarks, removeBookmark, VerseBookmark } from '@/store/bookmarkService';
import { getChapter, getVerse } from '@/quran/verseService';
import { getPageForVerse } from '@/quran/pageService';
import { groupBySurah, VerseRef } from '@/quran/verseGroups';
import { QURAN_FONT, toArabicNumerals } from '@/theme/fonts';
import { HIGHLIGHT_PALETTE, AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { scaled } from '@/theme/verseScale';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';
import type { RootStackParamList } from '@/navigation/AppNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type Tab = 'colors' | 'notes' | 'bookmarks';
const isValidVerse = (s: number, v: number) => getVerse(s, v) !== undefined;

export default function HighlightsScreen() {
  const styles = useThemedStyles(makeStyles);
  const { verseScale } = useTheme();
  const verseSize = { fontSize: scaled(FONT_SIZE.lg, verseScale), lineHeight: scaled(36, verseScale) };
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'Highlights'>>();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'colors');
  const [items, setItems] = useState<HighlightItem[] | null>(null);
  const [notes, setNotes] = useState<VerseNote[] | null>(null);
  const [bookmarks, setBookmarks] = useState<VerseBookmark[] | null>(null);
  const [bookmarksBySurah, setBookmarksBySurah] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);

  // تتحدث كل ما رجعنا للشاشة (لو لوّن أو كتب ملاحظة في المصحف)
  useFocusEffect(
    useCallback(() => {
      loadAllHighlights().then((map) => setItems(buildHighlightList(map, isValidVerse)));
      getAllNotes().then((all) => setNotes(all.filter((n) => isValidVerse(n.surahId, n.verse))));
      getAllBookmarks().then((all) => setBookmarks(all.filter((b) => isValidVerse(b.surahId, b.verse))));
    }, []),
  );

  const openVerse = (surahId: number, verse: number) =>
    navigation.navigate('SurahReader', { surahId, scrollToVerse: verse });
  const metaLine = (surahId: number, verse: number) =>
    `${getChapter(surahId)?.name ?? ''} · آية ${toArabicNumerals(verse)} · صفحة ${toArabicNumerals(getPageForVerse(surahId, verse))}`;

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
        onPress={() => openVerse(item.surahId, item.verse)}
      >
        <View style={[styles.swatchBar, { backgroundColor: item.color }]} />
        <View style={styles.rowBody}>
          <Text style={styles.meta}>{metaLine(item.surahId, item.verse)}</Text>
          <Text style={[styles.verse, verseSize]} numberOfLines={3}>
            {verse?.t}
          </Text>
        </View>
      </Pressable>
    );
  };

  const renderNote = ({ item }: ListRenderItemInfo<VerseNote>) => (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => openVerse(item.surahId, item.verse)}
    >
      <View style={styles.rowBody}>
        <Text style={styles.meta}>{metaLine(item.surahId, item.verse)}</Text>
        <Text style={[styles.verse, verseSize]} numberOfLines={2}>
          {getVerse(item.surahId, item.verse)?.t}
        </Text>
        <Text style={styles.noteText} numberOfLines={4}>📝 {item.text}</Text>
      </View>
    </Pressable>
  );

  const renderBookmark = ({ item }: ListRenderItemInfo<VerseBookmark>) => (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => openVerse(item.surahId, item.verse)}
    >
      <View style={styles.rowBody}>
        <Text style={styles.meta}>📑 {metaLine(item.surahId, item.verse)}</Text>
        <Text style={[styles.verse, verseSize]} numberOfLines={2}>
          {getVerse(item.surahId, item.verse)?.t}
        </Text>
      </View>
      <Pressable
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="شيل العلامة"
        onPress={async () => {
          await removeBookmark(item.surahId, item.verse);
          setBookmarks((all) => (all ?? []).filter((b) => b !== item));
        }}
        style={styles.removeBtn}
      >
        <Text style={styles.removeText}>✕</Text>
      </Pressable>
    </Pressable>
  );

  // 📖 قائمة مقسّمة تحت اسم كل سورة
  function grouped<T extends VerseRef>(data: T[], renderRow: (info: ListRenderItemInfo<T>) => React.ReactElement) {
    const sections = groupBySurah(data).map((g) => ({ surahId: g.surahId, data: g.data }));
    return (
      <SectionList
        sections={sections}
        keyExtractor={(x) => `${x.surahId}:${x.verse}`}
        renderItem={({ item, index }) => renderRow({ item, index } as ListRenderItemInfo<T>)}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>
            📖 {getChapter(section.surahId)?.name ?? ''} ({toArabicNumerals(section.data.length)})
          </Text>
        )}
        stickySectionHeadersEnabled
        initialNumToRender={15}
      />
    );
  }

  const tabs = (
    <View style={styles.tabs}>
      <TabButton label={`🎨 الملوّنة (${toArabicNumerals(items?.length ?? 0)})`} active={tab === 'colors'} onPress={() => setTab('colors')} />
      <TabButton label={`📝 ملاحظاتي (${toArabicNumerals(notes?.length ?? 0)})`} active={tab === 'notes'} onPress={() => setTab('notes')} />
      <TabButton label={`📑 العلامات (${toArabicNumerals(bookmarks?.length ?? 0)})`} active={tab === 'bookmarks'} onPress={() => setTab('bookmarks')} />
    </View>
  );

  if (items === null || notes === null || bookmarks === null) return <View style={styles.container} />;

  if (tab === 'bookmarks') {
    return (
      <View style={styles.container}>
        {tabs}
        {bookmarks.length === 0 ? (
          <Empty icon="📑" title="ما حطيت أي علامة بعد" text="افتح المصحف، اضغط على أي آية، ثم «علامة 📑»، وتلقاها هنا." />
        ) : (
          <>
            <View style={styles.chips}>
              <Pressable onPress={() => setBookmarksBySurah(true)} style={[styles.chip, bookmarksBySurah && styles.chipActive]} accessibilityState={{ selected: bookmarksBySurah }}>
                <Text style={styles.chipText}>📖 حسب السورة</Text>
              </Pressable>
              <Pressable onPress={() => setBookmarksBySurah(false)} style={[styles.chip, !bookmarksBySurah && styles.chipActive]} accessibilityState={{ selected: !bookmarksBySurah }}>
                <Text style={styles.chipText}>🕒 الأحدث</Text>
              </Pressable>
            </View>
            {bookmarksBySurah ? (
              grouped(bookmarks, renderBookmark)
            ) : (
              <FlatList data={bookmarks} keyExtractor={(x) => `${x.surahId}:${x.verse}`} renderItem={renderBookmark} initialNumToRender={15} />
            )}
          </>
        )}
      </View>
    );
  }

  if (tab === 'notes') {
    return (
      <View style={styles.container}>
        {tabs}
        {notes.length === 0 ? (
          <Empty icon="📝" title="ما كتبت أي ملاحظة بعد" text="افتح المصحف، اضغط على أي آية، ثم «ملاحظة 📝»، وتلقاها هنا." />
        ) : (
          grouped(notes, renderNote)
        )}
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        {tabs}
        <Empty icon="🎨" title="ما لوّنت أي آية بعد" text="افتح المصحف، اضغط على أي آية، ثم «لوّن الآية 🎨»، وتلقاها هنا." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {tabs}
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

      {grouped(shown, renderItem)}
    </View>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]} accessibilityState={{ selected: active }}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Empty({ icon, title, text }: { icon: string; title: string; text: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  tabs: { flexDirection: 'row-reverse', padding: SPACING.sm, gap: SPACING.sm, backgroundColor: c.backgroundCard },
  tab: { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm, borderRadius: RADIUS.md },
  tabActive: { backgroundColor: c.selected },
  removeBtn: { justifyContent: 'center', paddingHorizontal: SPACING.md },
  removeText: { fontSize: FONT_SIZE.md, color: c.textMuted },
  tabText: { fontSize: FONT_SIZE.sm, color: c.textMedium },
  tabTextActive: { color: c.textDark, fontWeight: FONT_WEIGHT.bold },
  noteText: { fontSize: FONT_SIZE.md, color: c.textDark, textAlign: 'right', marginTop: SPACING.sm, lineHeight: 24 },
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  emptyIcon: { fontSize: 44, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: c.textDark, marginBottom: SPACING.sm },
  sectionHeader: {
    textAlign: 'right',
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: c.goldDark,
    backgroundColor: c.backgroundLight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.separator,
  },
  emptyText: { fontSize: FONT_SIZE.md, color: c.textMedium, textAlign: 'center', lineHeight: 26 },
});
