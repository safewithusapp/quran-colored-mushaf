import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import chapters from '@/data/chapters.json';
import { APP_COLORS } from '@/theme/colors';
import { TEXT_STYLE, FONT_SIZE, LINE_HEIGHT, SPACING, RADIUS } from '@/theme';

interface Chapter {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  type: string;
  total_verses: number;
}

const CHAPTERS = chapters as Chapter[];

// 📜 فهرس السور — ١١٤ سورة، يضغط أي وحدة يفتح صفحاتها
export default function SurahListScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <FlatList
        data={CHAPTERS}
        keyExtractor={(item: Chapter) => String(item.id)}
        renderItem={({ item }: { item: Chapter }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('SurahReader', { surahId: item.id })
            }
          >
            <View style={styles.numberBadge}>
              <Text style={styles.numberText}>{item.id}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.surahName}>{item.name}</Text>
              <Text style={styles.surahMeta}>
                {item.type === 'meccan' ? 'مكية' : 'مدنية'} ·{' '}
                {item.total_verses} آية
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.backgroundLight,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.cardBorder,
  },
  numberBadge: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: APP_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.md,
  },
  numberText: {
    ...TEXT_STYLE.verseNumber,
    color: APP_COLORS.gold,
  },
  info: {
    flex: 1,
    alignItems: 'flex-end',
  },
  surahName: {
    ...TEXT_STYLE.surahName,
    color: APP_COLORS.textDark,
  },
  surahMeta: {
    ...TEXT_STYLE.surahMeta,
    color: APP_COLORS.textMedium,
    marginTop: SPACING.xs,
    lineHeight: LINE_HEIGHT.body,
  },
});
