import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { HIGHLIGHT_PALETTE, AppColorsType } from '@/theme/colors';
import { useThemedStyles } from '@/theme';

interface Props {
  onPick: (color: string) => void;
  onClear: () => void;
}

// 🎨 عجلة الألوان الكاملة — تظهر تحت الآية المختارة
export default function ColorPickerSheet({ onPick, onClear }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {HIGHLIGHT_PALETTE.map((color) => (
          <Pressable
            key={color}
            style={[styles.swatch, { backgroundColor: color }]}
            onPress={() => onPick(color)}
          />
        ))}
      </View>
      <Pressable style={styles.clearBtn} onPress={onClear}>
        <Text style={styles.clearText}>🧹 إزالة التلوين</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: {
    backgroundColor: c.backgroundLight,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: c.cardBorder,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
  },
  clearBtn: {
    marginTop: 12,
    alignSelf: 'center',
  },
  clearText: {
    color: c.textDark,
    fontSize: 14,
  },
});
