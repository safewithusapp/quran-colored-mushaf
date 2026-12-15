import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { TOTAL_PAGES } from '@/quran/pageService';
import { parseSurahNumber, resolveVerseJump } from '@/quran/verseJump';
import chapters from '@/quran/data/chapters.json';
import { toArabicNumerals } from '@/theme/fonts';
import type { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';

interface Props {
  onOpenPage: (page: number) => void;
  onOpenVerse: (surahId: number, verse: number) => void;
}

const CHAPTERS = chapters as { id: number; name: string; total_verses: number }[];
const VERSE_COUNTS = CHAPTERS.map((c) => c.total_verses);

/** يحوّل الأرقام العربية (٠-٩) إلى أرقام عادية عشان يفهمها التطبيق */
export function parsePageInput(text: string): number | null {
  const western = text.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (!/^\d{1,3}$/.test(western)) return null;
  const page = Number(western);
  return page >= 1 && page <= TOTAL_PAGES ? page : null;
}

/** 🔢 الانتقال لصفحة معيّنة من ١ إلى ٦٠٤، أو لآية معيّنة (سورة + آية) */
export default function PageJump({ onOpenPage, onOpenVerse }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const page = parsePageInput(text);
  const invalid = text.trim().length > 0 && page === null;

  const [surahText, setSurahText] = useState('');
  const [verseText, setVerseText] = useState('');
  const surahId = parseSurahNumber(surahText, VERSE_COUNTS);
  const chapter = surahId ? CHAPTERS[surahId - 1] : null;
  const target = resolveVerseJump(surahText, verseText, VERSE_COUNTS);
  const surahInvalid = surahText.trim().length > 0 && surahId === null;
  const verseInvalid = !!chapter && verseText.trim().length > 0 && target === null;
  const openVerse = () => target && onOpenVerse(target.surahId, target.verse);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>اكتب رقم الصفحة (١ - ٦٠٤)</Text>
      <TextInput
        style={[styles.input, invalid && styles.inputInvalid]}
        value={text}
        onChangeText={setText}
        keyboardType="number-pad"
        maxLength={3}
        textAlign="center"
        returnKeyType="go"
        onSubmitEditing={() => page && onOpenPage(page)}
        placeholder="مثال: ٤٢"
        placeholderTextColor={colors.textMuted}
      />
      {invalid && <Text style={styles.error}>الرقم لازم يكون بين ١ و ٦٠٤</Text>}
      <Pressable
        style={[styles.button, page === null && styles.buttonDisabled]}
        disabled={page === null}
        onPress={() => page && onOpenPage(page)}
      >
        <Text style={styles.buttonText}>افتح الصفحة</Text>
      </Pressable>

      <View style={styles.divider} />

      <Text style={styles.label}>🎯 انتقل لآية</Text>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.small}>رقم السورة</Text>
          <TextInput
            style={[styles.input, styles.smallInput, surahInvalid && styles.inputInvalid]}
            value={surahText}
            onChangeText={setSurahText}
            keyboardType="number-pad"
            maxLength={3}
            textAlign="center"
            placeholder="٢"
            placeholderTextColor={colors.textMuted}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.small}>رقم الآية</Text>
          <TextInput
            style={[styles.input, styles.smallInput, verseInvalid && styles.inputInvalid]}
            value={verseText}
            onChangeText={setVerseText}
            keyboardType="number-pad"
            maxLength={3}
            textAlign="center"
            returnKeyType="go"
            onSubmitEditing={openVerse}
            placeholder="٢٥٥"
            placeholderTextColor={colors.textMuted}
          />
        </View>
      </View>
      {chapter && (
        <Text style={styles.small}>
          سورة {chapter.name} · {toArabicNumerals(chapter.total_verses)} آية
        </Text>
      )}
      {surahInvalid && <Text style={styles.error}>رقم السورة لازم يكون بين ١ و ١١٤</Text>}
      {verseInvalid && chapter && (
        <Text style={styles.error}>رقم الآية لازم يكون بين ١ و {toArabicNumerals(chapter.total_verses)}</Text>
      )}
      <Pressable
        style={[styles.button, target === null && styles.buttonDisabled]}
        disabled={target === null}
        onPress={openVerse}
      >
        <Text style={styles.buttonText}>افتح الآية</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: { padding: SPACING.lg, alignItems: 'center' },
  label: { fontSize: FONT_SIZE.md, color: c.textMedium, marginBottom: SPACING.md },
  input: {
    width: 140,
    fontSize: FONT_SIZE.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.inputBorder,
    backgroundColor: c.backgroundCard,
    color: c.textDark,
  },
  inputInvalid: { borderColor: '#C0392B' },
  error: { marginTop: SPACING.sm, color: '#C0392B', fontSize: FONT_SIZE.sm },
  button: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
    backgroundColor: c.background,
  },
  buttonDisabled: { opacity: 0.4 },
  divider: { alignSelf: 'stretch', height: 1, backgroundColor: c.cardBorder, marginVertical: SPACING.xl },
  row: { flexDirection: 'row-reverse', gap: SPACING.lg },
  field: { alignItems: 'center' },
  small: { fontSize: FONT_SIZE.sm, color: c.textMedium, marginBottom: SPACING.xs, marginTop: SPACING.xs },
  smallInput: { width: 100 },
  buttonText: { color: c.gold, fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold },
});
