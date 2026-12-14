import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { TOTAL_PAGES } from '@/quran/pageService';
import type { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';

interface Props {
  onOpenPage: (page: number) => void;
}

/** يحوّل الأرقام العربية (٠-٩) إلى أرقام عادية عشان يفهمها التطبيق */
export function parsePageInput(text: string): number | null {
  const western = text.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (!/^\d{1,3}$/.test(western)) return null;
  const page = Number(western);
  return page >= 1 && page <= TOTAL_PAGES ? page : null;
}

/** 🔢 الانتقال لصفحة معيّنة من ١ إلى ٦٠٤ */
export default function PageJump({ onOpenPage }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const page = parsePageInput(text);
  const invalid = text.trim().length > 0 && page === null;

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
  buttonText: { color: c.gold, fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold },
});
