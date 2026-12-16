/**
 * ⚙️ SettingsScreen — الإعدادات والمصادر
 *
 *  المظهر        → تلقائي (حسب الجوال) / فاتح / ليلي
 *  النسخة الاحتياطية → حفظ الألوان والملاحظات والعلامات في ملف، واستعادتها
 *  المصادر       → من وين جا نص القرآن والخط والصفحات، وتراخيصها (نفس CREDITS.md)
 *  عن التطبيق    → الاسم والإصدار، و«مجاني»
 */
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Linking, Switch } from 'react-native';
import appConfig from '../../app.json';
import type { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, LINE_HEIGHT } from '@/theme';
import type { ThemeMode } from '@/store/settingsService';
import { createBackupJson, restoreBackupJson } from '@/store/backupService';
import type { BackupCounts } from '@/store/backupFormat';
import { saveBackupFile, pickBackupFile } from '@/quran/backupFile';
import { toArabicNumerals, QURAN_FONT } from '@/theme/fonts';
import { VERSE_SCALES, scaled } from '@/theme/verseScale';
import { getVerse } from '@/quran/verseService';

const countsText = (c: BackupCounts) =>
  `${toArabicNumerals(c.highlights)} لون، ${toArabicNumerals(c.notes)} ملاحظة، ${toArabicNumerals(c.bookmarks)} علامة`;

const RESTORE_ERRORS: Record<string, string> = {
  too_big: 'الملف كبير جدًا، وما يشبه ملف النسخة الاحتياطية.',
  not_json: 'هذا الملف مو نسخة احتياطية من التطبيق.',
  not_backup: 'هذا الملف مو نسخة احتياطية من التطبيق.',
  new_version: 'هذي النسخة من إصدار أحدث للتطبيق. حدّث التطبيق وجرّب مرة ثانية.',
};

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
  const { mode, setMode, pureBlack, setPureBlack, verseScale, setVerseScale, colors } = useTheme();
  // معاينة الحجم بنص الفاتحة ٢ من النص المفحوص (مو مكتوب باليد)
  const sample = getVerse(1, 2)?.t ?? '';
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const createBackup = async () => {
    setBusy(true);
    try {
      const { json, counts } = await createBackupJson();
      const day = new Date().toISOString().slice(0, 10);
      await saveBackupFile(`almushaf-almulawwan-${day}.json`, json);
      setBackupMsg(`✅ النسخة جاهزة: ${countsText(counts)}`);
    } catch {
      setBackupMsg('ما قدرنا ننشئ النسخة، جرّب مرة ثانية.');
    } finally {
      setBusy(false);
    }
  };

  const restoreBackup = async () => {
    setBusy(true);
    try {
      const raw = await pickBackupFile();
      if (raw === null) return;
      const result = await restoreBackupJson(raw);
      if (!result.ok) {
        setBackupMsg(RESTORE_ERRORS[result.error]);
        return;
      }
      setBackupMsg(
        `✅ تمت الاستعادة: ${countsText(result.counts)}` +
          (result.skipped ? `\nتجاهلنا ${toArabicNumerals(result.skipped)} عنصر غير صحيح.` : ''),
      );
    } catch (e) {
      setBackupMsg((e as Error)?.message === 'too_big' ? RESTORE_ERRORS.too_big : 'ما قدرنا نقرأ الملف، جرّب مرة ثانية.');
    } finally {
      setBusy(false);
    }
  };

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
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>⚫ خلفية سوداء للوضع الليلي</Text>
          <Switch
            value={pureBlack}
            onValueChange={setPureBlack}
            trackColor={{ true: colors.gold, false: colors.inputBorder }}
            accessibilityLabel="خلفية سوداء للوضع الليلي"
          />
        </View>
        <Text style={styles.hint}>تشتغل لما يكون المظهر ليلي، وتريح العين في الظلام.</Text>
      </View>

      {/* ── حجم خط الآيات ── */}
      <Text style={styles.sectionTitle}>🔠 حجم خط الآيات</Text>
      <View style={styles.card}>
        <View style={styles.segment}>
          {VERSE_SCALES.map((opt) => {
            const active = verseScale === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setVerseScale(opt.value)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.sizeSample, { fontSize: scaled(FONT_SIZE.lg, verseScale), lineHeight: scaled(36, verseScale) }]}>
          {sample}
        </Text>
        <Text style={styles.hint}>يكبّر ويصغّر الآيات في البحث و«آياتي» وآية اليوم. صفحة المصحف سطورها ثابتة مثل المصحف المطبوع.</Text>
      </View>

      {/* ── النسخة الاحتياطية ── */}
      <Text style={styles.sectionTitle}>💾 النسخة الاحتياطية</Text>
      <View style={styles.card}>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={createBackup}
          style={({ pressed }: { pressed: boolean }) => [styles.backupBtn, busy && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.backupText}>📤 إنشاء نسخة احتياطية</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={restoreBackup}
          style={({ pressed }: { pressed: boolean }) => [styles.backupBtn, styles.backupBtnGap, busy && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.backupText}>📥 استعادة نسخة احتياطية</Text>
        </Pressable>
        {backupMsg && <Text style={styles.backupMsg}>{backupMsg}</Text>}
        <Text style={styles.hint}>
          النسخة فيها ألوانك وملاحظاتك وعلاماتك. احفظ الملف في مكان آمن، وإذا غيّرت جوالك استعده من هنا. الاستعادة تضيف اللي في الملف وما تمسح شي.
        </Text>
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
        <Text style={styles.aboutLine}>مجاني</Text>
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
  sizeSample: {
    fontFamily: QURAN_FONT,
    color: c.textVerse,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginTop: SPACING.md,
  },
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
  backupBtn: { borderRadius: RADIUS.md, borderWidth: 1, borderColor: c.inputBorder, paddingVertical: SPACING.md, alignItems: 'center' },
  backupBtnGap: { marginTop: SPACING.sm },
  backupText: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textDark },
  backupMsg: { fontSize: FONT_SIZE.sm, color: c.textDark, textAlign: 'right', marginTop: SPACING.md, lineHeight: LINE_HEIGHT.body },
  disabled: { opacity: 0.5 },
  switchRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.lg },
  switchLabel: { fontSize: FONT_SIZE.md, color: c.textDark, textAlign: 'right' },
  credit: { paddingVertical: SPACING.md },
  creditBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.separator },
  pressed: { backgroundColor: c.pressed },
  creditWhat: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textDark, textAlign: 'right' },
  creditSource: { fontSize: FONT_SIZE.sm, color: c.textMedium, textAlign: 'right', marginTop: SPACING.xs, lineHeight: LINE_HEIGHT.body },
  creditLicense: { fontSize: FONT_SIZE.sm, color: c.goldDark, textAlign: 'right', marginTop: SPACING.xs },
  aboutName: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: c.textDark, textAlign: 'right' },
  aboutLine: { fontSize: FONT_SIZE.sm, color: c.textMedium, textAlign: 'right', marginTop: SPACING.sm, lineHeight: LINE_HEIGHT.body },
});
