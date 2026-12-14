import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';
import { NOTE_MAX_LENGTH } from '@/store/notesService';

interface Props {
  /** عنوان الآية: «البقرة · آية ٢٥٥» */
  title: string;
  initialText: string;
  onSave: (text: string) => void;
  onDelete: () => void;
  onCancel: () => void;
}

/** 📝 NoteSheet — كتابة ملاحظة على آية، تظهر أسفل المصحف */
export default function NoteSheet({ title, initialText, onSave, onDelete, onCancel }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [text, setText] = useState(initialText);
  useEffect(() => setText(initialText), [initialText]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📝 {title}</Text>
        <Pressable onPress={onCancel} hitSlop={10}>
          <Text style={styles.cancel}>إلغاء ✕</Text>
        </Pressable>
      </View>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="اكتب ملاحظتك على الآية..."
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={NOTE_MAX_LENGTH}
        autoFocus
        textAlign="right"
      />
      <View style={styles.actions}>
        <Pressable style={styles.saveBtn} onPress={() => onSave(text)}>
          <Text style={styles.saveText}>💾 حفظ</Text>
        </Pressable>
        {initialText.length > 0 && (
          <Pressable style={styles.deleteBtn} onPress={onDelete}>
            <Text style={styles.deleteText}>🗑️ حذف الملاحظة</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: {
    backgroundColor: c.backgroundLight,
    borderTopWidth: 1,
    borderTopColor: c.cardBorder,
    padding: SPACING.md,
  },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textDark },
  cancel: { color: c.textMedium },
  input: {
    minHeight: 90,
    maxHeight: 180,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.inputBorder,
    backgroundColor: c.backgroundCard,
    color: c.textDark,
    fontSize: FONT_SIZE.md,
    textAlignVertical: 'top',
    writingDirection: 'rtl',
  },
  actions: { flexDirection: 'row-reverse', gap: SPACING.sm, marginTop: SPACING.sm },
  saveBtn: { backgroundColor: c.gold, borderRadius: RADIUS.md, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg },
  saveText: { color: '#1A1208', fontWeight: FONT_WEIGHT.bold, fontSize: FONT_SIZE.md },
  deleteBtn: { borderRadius: RADIUS.md, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: c.inputBorder },
  deleteText: { color: c.textMedium, fontSize: FONT_SIZE.sm },
});
