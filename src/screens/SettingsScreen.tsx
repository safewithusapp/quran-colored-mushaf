/**
 * ⚙️ SettingsScreen — الإعدادات والمصادر
 *
 *  المظهر        → تلقائي (حسب الجوال) / فاتح / ليلي
 *  المصادر       → من وين جا نص القرآن والخط والصفحات، وتراخيصها (نفس CREDITS.md)
 *  عن التطبيق    → الاسم والإصدار، وإنه صدقة جارية
 */
import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Linking } from 'react-native';
import appConfig from '../../app.json';
import type { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, LINE_HEIGHT } from '@/theme';
import type { ThemeMode } from '@/store/settingsService';

const THEME_OPTIONS: { mode: ThemeMode; icon: string; label: string }[] = [
  { mode: 'system', icon: '📱', label: 'تلقائي' },
  { mode: 'light', icon: '☀️', label: 'فاتح' },
  { mode: 'dark', icon: '🌙', label: 'ليلي' },
];

/** المصادر والتراخيص: نفس جدول CREDITS.md في المستودع */
export const CREDITS: { what: string; source: string; license: string; url: string }[] = [
  {
    what: 'نص القرآن الكريم (رسم عثماني، رواية حفص)',
    source: 'بيانات مصحف المدينة ١٤٤١هـ من مكتبة quran-madina-html، طارق الديب',
    license: 'رخصة «وقف» العامة 2.0',
    url: 'https://github.com/tarekeldeeb/quran-madina-html',
  },
  {
    what: 'خط المصحف QMH New Madina',
    source: 'نفس المكتبة، بلا أي تعديل في الحروف',
    license: 'رخصة «وقف» العامة 2.0',
    url: 'https://github.com/ojuba-org/waqf/tree/master/2.0',
  },
  {
    what: 'صفحات مصحف المدينة الـ ٦٠٤',
    source: 'نفس المكتبة، منسوخة كما هي',
    license: 'رخصة «وقف» العامة 2.0',
    url: 'https://github.com/tarekeldeeb/quran-madina-html',
  },
  {
    what: 'مرجع الفحص المستقل للنص',
    source: 'نص Tanzil العثماني (للمقارنة فقط، لا يُعرض في التطبيق)',
    license: 'CC BY 3.0',
    url: 'https://tanzil.net',
  },
];

export default function SettingsScreen() {
  const styles = useThemedStyles(makeStyles);
  const { mode, setMode } = useTheme();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ── المظهر ── */}
      <Text style={styles.sectionTitle}>🎨 المظهر</Text>
      <View style={styles.card}>
        <View style={styles.segment}>
          {THEME_OPTIONS.map((opt) => {
            const active = mode === opt.mode;
            return (
              <Pressable
                key={opt.mode}
                onPress={() => setMode(opt.mode)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              >
                <Text style={styles.segmentIcon}>{opt.icon}</Text>
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.hint}>«تلقائي» يتبع إعداد جوالك: نهار فاتح، وليل ليلي.</Text>
      </View>

      {/* ── المصادر والتراخيص ── */}
      <Text style={styles.sectionTitle}>📜 المصادر والتراخيص</Text>
      <View style={styles.card}>
        {CREDITS.map((c, i) => (
          <Pressable
            key={c.what}
            onPress={() => Linking.openURL(c.url)}
            accessibilityRole="link"
            style={({ pressed }: { pressed: boolean }) => [styles.credit, i > 0 && styles.creditBorder, pressed && styles.pressed]}
          >
            <Text style={styles.creditWhat}>{c.what}</Text>
            <Text style={styles.creditSource}>{c.source}</Text>
            <Text style={styles.creditLicense}>{c.license} ↗</Text>
          </Pressable>
        ))}
      </View>

      {/* ── عن التطبيق ── */}
      <Text style={styles.sectionTitle}>🤲🏻 عن التطبيق</Text>
      <View style={styles.card}>
        <Text style={styles.aboutName}>{appConfig.expo.name}</Text>
        <Text style={styles.aboutLine}>الإصدار {appConfig.expo.version}</Text>
        <Text style={styles.aboutLine}>صدقة جارية: مجاني، بلا إعلانات، بلا اشتراكات.</Text>
        <Text style={styles.aboutLine}>كل ما تحفظه (الألوان، آخر قراءة، الختمة) يبقى في جوالك فقط.</Text>
      </View>
    </ScrollView>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.backgroundLight },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: c.textMedium,
    textAlign: 'right',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  card: {
    backgroundColor: c.backgroundCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.cardBorder,
    padding: SPACING.md,
  },
  segment: { flexDirection: 'row-reverse', gap: SPACING.sm },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.inputBorder,
  },
  segmentBtnActive: { backgroundColor: c.selected, borderColor: c.gold },
  segmentIcon: { fontSize: 22, marginBottom: SPACING.xs },
  segmentText: { fontSize: FONT_SIZE.sm, color: c.textMedium },
  segmentTextActive: { color: c.textDark, fontWeight: FONT_WEIGHT.bold },
  hint: { fontSize: FONT_SIZE.xs, color: c.textMuted, textAlign: 'right', marginTop: SPACING.md },
  credit: { paddingVertical: SPACING.md },
  creditBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.separator },
  pressed: { backgroundColor: c.pressed },
  creditWhat: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textDark, textAlign: 'right' },
  creditSource: { fontSize: FONT_SIZE.sm, color: c.textMedium, textAlign: 'right', marginTop: SPACING.xs, lineHeight: LINE_HEIGHT.body },
  creditLicense: { fontSize: FONT_SIZE.sm, color: c.goldDark, textAlign: 'right', marginTop: SPACING.xs },
  aboutName: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: c.textDark, textAlign: 'right' },
  aboutLine: { fontSize: FONT_SIZE.sm, color: c.textMedium, textAlign: 'right', marginTop: SPACING.sm, lineHeight: LINE_HEIGHT.body },
});
