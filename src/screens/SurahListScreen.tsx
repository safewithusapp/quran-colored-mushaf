import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  ListRenderItemInfo,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import chapters from '@/quran/data/chapters.json';
import type { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, SPACING, RADIUS } from '@/theme';
import { getPageForVerse } from '@/quran/pageService';
import JuzList from '@/parts/JuzList';
import PageJump from '@/parts/PageJump';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📋 الأنواع
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
interface Chapter {
  id:              number;
  name:            string;
  transliteration: string;
  translation:     string;
  type:            'meccan' | 'medinan';
  total_verses:    number;
}

type FilterTab = 'all' | 'meccan' | 'medinan';

/** طريقة الفهرسة: بالسورة، أو بالجزء، أو برقم الصفحة */
type IndexMode = 'surah' | 'juz' | 'page';

const ALL_CHAPTERS = chapters as Chapter[];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📜 شاشة فهرس السور
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function SurahListScreen() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const navigation    = useNavigation<any>();
  const [tab, setTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<IndexMode>('surah');
  const openPage = (page: number) => navigation.navigate('SurahReader', { page });

  // تصفية السور حسب التبويب والبحث
  const filtered = useMemo(() => {
    let list = ALL_CHAPTERS;

    // فلتر النوع
    if (tab === 'meccan')  list = list.filter((c) => c.type === 'meccan');
    if (tab === 'medinan') list = list.filter((c) => c.type === 'medinan');

    // فلتر البحث (اسم السورة أو رقمها)
    const q = query.trim();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.includes(q) ||
          c.transliteration.toLowerCase().includes(q.toLowerCase()) ||
          String(c.id) === q,
      );
    }

    return list;
  }, [tab, query]);

  const renderItem = ({ item }: ListRenderItemInfo<Chapter>) => (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => navigation.navigate('SurahReader', { surahId: item.id })}
    >
      {/* رقم السورة */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.id}</Text>
      </View>

      {/* معلومات السورة */}
      <View style={styles.info}>
        <Text style={styles.surahName}>{item.name}</Text>
        <Text style={styles.surahMeta}>
          <Text style={[
            styles.typeTag,
            item.type === 'meccan' ? styles.meccanTag : styles.medinanTag,
          ]}>
            {item.type === 'meccan' ? ' مكية ' : ' مدنية '}
          </Text>
          {'  '}
          {item.total_verses} آية  •  صفحة {getPageForVerse(item.id)}
        </Text>
      </View>

      {/* سهم للدلالة على التنقل */}
      <Text style={styles.arrow}>‹</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>

      {/* ── طريقة الفهرسة ── */}
      <View style={[styles.tabs, styles.modeTabs]}>
        <TabBtn label="السور"   active={mode === 'surah'} onPress={() => setMode('surah')} />
        <TabBtn label="الأجزاء" active={mode === 'juz'}   onPress={() => setMode('juz')} />
        <TabBtn label="الصفحة"  active={mode === 'page'}  onPress={() => setMode('page')} />
      </View>

      {mode === 'juz' && <JuzList onOpenPage={openPage} />}
      {mode === 'page' && (
        <PageJump
          onOpenPage={openPage}
          onOpenVerse={(surahId, verse) => navigation.navigate('SurahReader', { surahId, scrollToVerse: verse })}
        />
      )}

      {mode === 'surah' && (<>
      {/* ── شريط البحث ── */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن سورة..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          textAlign="right"
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* ── تبويبات التصفية ── */}
      <View style={styles.tabs}>
        <TabBtn label="الكل"   active={tab === 'all'}     onPress={() => setTab('all')} />
        <TabBtn label="مكية"   active={tab === 'meccan'}  onPress={() => setTab('meccan')} />
        <TabBtn label="مدنية"  active={tab === 'medinan'} onPress={() => setTab('medinan')} />
      </View>

      {/* ── عداد النتائج ── */}
      {query.length > 0 && (
        <Text style={styles.resultCount}>
          {filtered.length} نتيجة
        </Text>
      )}

      {/* ── القائمة ── */}
      <FlatList
        data={filtered}
        keyExtractor={(item: Chapter) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={<EmptyState query={query} />}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : undefined}
      />
      </>)}
    </View>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🗂️ مكوّن: زر التبويب
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function TabBtn({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      style={[styles.tab, active && styles.tabActive]}
      onPress={onPress}
    >
      <Text style={[styles.tabText, active && styles.tabTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📭 مكوّن: لا نتائج
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function EmptyState({ query }: { query: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>🔍</Text>
      <Text style={styles.emptyText}>
        {query ? `لا توجد سورة باسم "${query}"` : 'لا توجد سور'}
      </Text>
    </View>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎨 الأنماط
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.backgroundLight,
  },

  // ── البحث ──
  searchBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    backgroundColor: c.backgroundCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.inputBorder,
    paddingHorizontal: SPACING.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontSize: FONT_SIZE.md,
    color: c.textDark,
    lineHeight: LINE_HEIGHT.body,
  },
  clearBtn: {
    padding: SPACING.xs,
  },
  clearText: {
    fontSize: FONT_SIZE.sm,
    color: c.textMuted,
  },

  // ── التبويبات ──
  modeTabs: {
    marginTop: SPACING.md,
  },
  tabs: {
    flexDirection: 'row-reverse',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    backgroundColor: c.backgroundCard,
    borderRadius: RADIUS.md,
    padding: 3,
    borderWidth: 1,
    borderColor: c.cardBorder,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  tabActive: {
    backgroundColor: c.background,
  },
  tabText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: c.textMedium,
  },
  tabTextActive: {
    color: c.gold,
    fontWeight: FONT_WEIGHT.bold,
  },

  // ── عداد النتائج ──
  resultCount: {
    textAlign: 'right',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xs,
    fontSize: FONT_SIZE.xs,
    color: c.textMuted,
  },

  // ── صف السورة ──
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.separator,
    backgroundColor: c.backgroundCard,
  },
  rowPressed: {
    backgroundColor: c.pressed,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.md,
  },
  badgeText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: c.gold,
  },
  info: {
    flex: 1,
    alignItems: 'flex-end',
  },
  surahName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: c.textDark,
    lineHeight: LINE_HEIGHT.heading,
    textAlign: 'right',
  },
  surahMeta: {
    fontSize: FONT_SIZE.xs,
    color: c.textMedium,
    marginTop: 3,
    textAlign: 'right',
    lineHeight: LINE_HEIGHT.tight,
  },
  typeTag: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    borderRadius: 4,
    overflow: 'hidden',
  },
  meccanTag: {
    color: '#7B5E2A',
    backgroundColor: '#FFF3DC',
  },
  medinanTag: {
    color: '#1A4731',
    backgroundColor: '#DCF0E3',
  },
  arrow: {
    fontSize: 20,
    color: c.textMuted,
    marginRight: SPACING.xs,
    transform: [{ scaleX: -1 }],
  },

  // ── لا نتائج ──
  emptyContainer: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    color: c.textMedium,
    textAlign: 'center',
  },
});
