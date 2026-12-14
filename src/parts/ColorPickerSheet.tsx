import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { HIGHLIGHT_PALETTE, APP_COLORS } from '@/theme/colors';

interface Props {
  onPick: (color: string) => void;
  onClear: () => void;
}

// 🎨 عجلة الألوان الكاملة — تظهر تحت الآية المختارة
export default function ColorPickerSheet({ onPick, onClear }: Props) {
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

const styles = StyleSheet.create({
  container: {
    backgroundColor: APP_COLORS.backgroundLight,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: APP_COLORS.cardBorder,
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
    color: APP_COLORS.textDark,
    fontSize: 14,
  },
});
