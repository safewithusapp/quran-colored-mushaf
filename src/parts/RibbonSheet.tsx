import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { AppColorsType } from '@/theme/colors';
import { useThemedStyles } from '@/theme';
import { toArabicNumerals } from '@/theme/fonts';
import { RIBBONS, RibbonId } from '@/store/ribbons';
import type { RibbonMarks } from '@/store/ribbonService';

interface Props {
  /** الصفحة اللي تقرأها الحين */
  page: number;
  marks: RibbonMarks;
  surahNameForPage: (page: number) => string;
  onPlace: (id: RibbonId) => void;
  onGo: (id: RibbonId) => void;
  onRemove: (id: RibbonId) => void;
  onClose: () => void;
}

/**
 * 🎀 RibbonSheet — «الفواصل»: أربع شرائط ملوّنة مثل شرائط المصحف الورقي
 * كل شريط: «📍 هنا» يحطه على صفحتك، «↪ روح» يفتح صفحته، «✕» يشيله
 */
export default function RibbonSheet({ page, marks, surahNameForPage, onPlace, onGo, onRemove, onClose }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>🎀 الفواصل</Text>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="إغلاق الفواصل">
          <Text style={styles.close}>إغلاق ✕</Text>
        </Pressable>
      </View>
      {RIBBONS.map((r) => {
        const mark = marks[r.id];
        const here = mark?.page === page;
        return (
          <View key={r.id} style={styles.row}>
            <View style={[styles.ribbon, { backgroundColor: r.color }]} />
            <View style={styles.info}>
              <Text style={styles.name}>{r.name}</Text>
              <Text style={styles.where} numberOfLines={1}>
                {mark
                  ? `صفحة ${toArabicNumerals(mark.page)} · ${surahNameForPage(mark.page)}${here ? ' (هنا)' : ''}`
                  : 'ما حطيته'}
              </Text>
            </View>
            {!here && (
              <Pressable
                onPress={() => onPlace(r.id)}
                style={styles.btn}
                accessibilityRole="button"
                accessibilityLabel={`حط الفاصل ${r.name} على هذي الصفحة`}
              >
                <Text style={styles.btnText}>📍 هنا</Text>
              </Pressable>
            )}
            {mark && !here && (
              <Pressable
                onPress={() => onGo(r.id)}
                style={styles.btn}
                accessibilityRole="button"
                accessibilityLabel={`روح لصفحة الفاصل ${r.name}`}
              >
                <Text style={styles.btnText}>↪ روح</Text>
              </Pressable>
            )}
            {mark && (
              <Pressable
                onPress={() => onRemove(r.id)}
                style={styles.btn}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`شيل الفاصل ${r.name}`}
              >
                <Text style={styles.btnText}>✕</Text>
              </Pressable>
            )}
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: {
    backgroundColor: c.backgroundLight,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: c.cardBorder,
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: c.textDark, fontSize: 16, fontWeight: '600' },
  close: { color: c.textMedium, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ribbon: { width: 10, height: 36, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  info: { flex: 1 },
  name: { color: c.textDark, fontSize: 15 },
  where: { color: c.textMuted, fontSize: 13 },
  btn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.cardBorder,
  },
  btnText: { color: c.textDark, fontSize: 13 },
});
