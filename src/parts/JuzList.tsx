import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ListRenderItemInfo } from 'react-native';
import { JUZ_BOUNDARIES, JuzBoundary } from '@/quran/juzService';
import { getChapter } from '@/quran/verseService';
import { getJuzStartPage } from '@/quran/pageService';
import { APP_COLORS } from '@/theme/colors';
import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, SPACING, RADIUS } from '@/theme';

interface Props {
  onOpenPage: (page: number) => void;
}

/** 📚 فهرس الأجزاء الثلاثين: من أين يبدأ كل جزء، وفي أي صفحة */
export default function JuzList({ onOpenPage }: Props) {
  const renderItem = ({ item }: ListRenderItemInfo<JuzBoundary>) => {
    const page = getJuzStartPage(item.juz);
    return (
      <Pressable
        style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.rowPressed]}
        onPress={() => onOpenPage(page)}
      >
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.juz}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.title}>الجزء {item.juz}</Text>
          <Text style={styles.meta}>
            يبدأ من {getChapter(item.surahId)?.name} آية {item.verseStart}  •  صفحة {page}
          </Text>
        </View>
        <Text style={styles.arrow}>‹</Text>
      </Pressable>
    );
  };

  return (
    <FlatList
      data={JUZ_BOUNDARIES}
      keyExtractor={(item: JuzBoundary) => String(item.juz)}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: APP_COLORS.separator,
    backgroundColor: APP_COLORS.backgroundCard,
  },
  rowPressed: { backgroundColor: APP_COLORS.pressed },
  badge: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: APP_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.md,
  },
  badgeText: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: APP_COLORS.gold },
  info: { flex: 1, alignItems: 'flex-end' },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: APP_COLORS.textDark,
    lineHeight: LINE_HEIGHT.heading,
    textAlign: 'right',
  },
  meta: {
    fontSize: FONT_SIZE.xs,
    color: APP_COLORS.textMedium,
    marginTop: 3,
    textAlign: 'right',
    lineHeight: LINE_HEIGHT.tight,
  },
  arrow: {
    fontSize: 20,
    color: APP_COLORS.textMuted,
    marginRight: SPACING.xs,
    transform: [{ scaleX: -1 }],
  },
});
