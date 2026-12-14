/**
 * 🔍 SearchScreen — البحث في نص القرآن
 * تكتب كلمة بالإملاء العادي (بدون تشكيل)، فتطلع الآيات اللي فيها، وتضغط على أي آية
 * فيفتح المصحف على صفحتها. كل شي داخل التطبيق، بدون إنترنت.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, ListRenderItemInfo } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { searchVerses, MIN_QUERY_LENGTH, MAX_RESULTS } from '@/quran/searchService';
import { getChapter, VerseRecord } from '@/quran/verseService';
import { getPageForVerse } from '@/quran/pageService';
import { QURAN_FONT } from '@/theme/fonts';
import { APP_COLORS } from '@/theme/colors';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';
import type { RootStackParamList } from '@/navigation/AppNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function SearchScreen() {
  const navigation = useNavigation<NavProp>();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  // ننتظر لحظة بعد آخر حرف قبل البحث، عشان الكتابة تبقى سلسة
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const result = useMemo(() => searchVerses(query), [query]);
  const tooShort = query.trim().length > 0 && query.replace(/\s/g, '').length < MIN_QUERY_LENGTH;

  const renderItem = ({ item }: ListRenderItemInfo<VerseRecord>) => (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => navigation.navigate('SurahReader', { surahId: item.s, scrollToVerse: item.v })}
    >
      <Text style={styles.meta}>
        {getChapter(item.s)?.name} · آية {item.v} · صفحة {getPageForVerse(item.s, item.v)}
      </Text>
      <Text style={styles.verse}>{item.t}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="اكتب كلمة من القرآن... مثال: الصبر"
          placeholderTextColor={APP_COLORS.textMuted}
          textAlign="right"
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
        />
        {text.length > 0 && (
          <Pressable onPress={() => setText('')} hitSlop={10} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {query.trim().length > 0 && !tooShort && (
        <Text style={styles.count}>
          {result.total === 0
            ? 'ما فيه آيات فيها هذي الكلمة'
            : result.total > MAX_RESULTS
              ? `${result.total} آية، نعرض أول ${MAX_RESULTS}. زِد كلمة عشان تضيّق البحث`
              : `${result.total} آية`}
        </Text>
      )}
      {tooShort && <Text style={styles.count}>اكتب حرفين أو أكثر</Text>}

      <FlatList
        data={result.verses}
        keyExtractor={(v: VerseRecord) => `${v.s}:${v.v}`}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={7}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: APP_COLORS.backgroundLight },
  searchBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    margin: SPACING.lg,
    marginBottom: SPACING.sm,
    backgroundColor: APP_COLORS.backgroundCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: APP_COLORS.inputBorder,
    paddingHorizontal: SPACING.md,
  },
  input: { flex: 1, paddingVertical: SPACING.md, fontSize: FONT_SIZE.md, color: APP_COLORS.textDark },
  clearBtn: { padding: SPACING.xs },
  clearText: { fontSize: FONT_SIZE.sm, color: APP_COLORS.textMuted },
  count: {
    textAlign: 'right',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    fontSize: FONT_SIZE.xs,
    color: APP_COLORS.textMuted,
  },
  row: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: APP_COLORS.separator,
    backgroundColor: APP_COLORS.backgroundCard,
  },
  rowPressed: { backgroundColor: APP_COLORS.pressed },
  meta: { textAlign: 'right', fontSize: FONT_SIZE.xs, color: APP_COLORS.goldDark, fontWeight: FONT_WEIGHT.medium },
  verse: {
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: QURAN_FONT,
    fontSize: FONT_SIZE.lg,
    lineHeight: 36,
    color: APP_COLORS.textVerse,
    marginTop: SPACING.xs,
  },
});
