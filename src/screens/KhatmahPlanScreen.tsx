/**
 * 📅 KhatmahPlanScreen — خطة الختمة (ورد يومي)
 *
 *  اختر مدة الختمة:  [٧] [١٠] [١٥] [٣٠] [٦٠] [٩٠] يوم
 *  → كل يوم يطلع لك في الرئيسية «ورد اليوم»: من صفحة كذا إلى صفحة كذا
 *  الخطة محفوظة في الجوال فقط، وتقدر تلغيها أو تبدأ من جديد بأي وقت.
 *  🔔 تذكير الورد: إشعار يومي بالوقت اللي يختاره القارئ (في الجوال فقط).
 */
import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Platform } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { AppColorsType } from '@/theme/colors';
import { useThemedStyles, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, LINE_HEIGHT } from '@/theme';
import { toArabicNumerals } from '@/theme/fonts';
import { TOTAL_PAGES } from '@/quran/pageService';
import { getPlan, startPlan, clearPlan } from '@/store/readingService';
import { KhatmahPlan, PLAN_DAY_OPTIONS, localDateString, todayWird } from '@/store/khatmahPlan';
import { WirdReminder, REMINDER_OPTIONS, reminderLabel, sameReminder } from '@/store/wirdReminder';
import { getWirdReminder, setWirdReminder } from '@/quran/notifications';

export default function KhatmahPlanScreen() {
  const styles = useThemedStyles(makeStyles);
  const navigation = useNavigation<any>();
  const [plan, setPlan] = useState<KhatmahPlan | null>(null);

  const [reminder, setReminder] = useState<WirdReminder | null>(null);
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    getPlan().then(setPlan);
    getWirdReminder().then(setReminder);
  }, []));

  const chooseReminder = async (next: WirdReminder | null) => {
    const ok = await setWirdReminder(next).catch(() => false);
    if (ok) {
      setReminder(next);
      setReminderMsg(next ? `🔔 بنذكّرك كل يوم الساعة ${reminderLabel(next)}` : 'تم إيقاف التذكير');
    } else {
      setReminder(null);
      setReminderMsg('ما قدرنا نشغّل التذكير. تأكد إن الإشعارات مسموحة للتطبيق في إعدادات الجوال.');
    }
  };

  const wird = plan ? todayWird(plan, localDateString(new Date()), TOTAL_PAGES) : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {wird && (
        <>
          <Text style={styles.sectionTitle}>📖 خطتك الحالية</Text>
          <View style={styles.card}>
            <Text style={styles.big}>ختمة في {toArabicNumerals(wird.totalDays)} يوم</Text>
            <Text style={styles.line}>
              {wird.ended
                ? 'انتهت مدة الخطة، تقبّل الله منك 🤲🏻'
                : `اليوم ${toArabicNumerals(wird.day)} من ${toArabicNumerals(wird.totalDays)} · ورد اليوم من صفحة ${toArabicNumerals(wird.fromPage)} إلى ${toArabicNumerals(wird.toPage)}`}
            </Text>
            <View style={styles.row}>
              <Pressable
                style={({ pressed }: { pressed: boolean }) => [styles.primaryBtn, pressed && styles.pressed]}
                onPress={() => navigation.navigate('SurahReader', { page: wird.fromPage })}
              >
                <Text style={styles.primaryText}>📖 اقرأ ورد اليوم</Text>
              </Pressable>
              <Pressable
                style={({ pressed }: { pressed: boolean }) => [styles.secondaryBtn, pressed && styles.pressed]}
                onPress={async () => {
                  await clearPlan();
                  setPlan(null);
                  if (reminder) await chooseReminder(null);
                }}
              >
                <Text style={styles.secondaryText}>إلغاء الخطة</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.sectionTitle}>🔔 تذكير الورد</Text>
          <View style={styles.card}>
            {Platform.OS === 'web' ? (
              <Text style={styles.line}>التذكير يشتغل في تطبيق الجوال فقط.</Text>
            ) : (
              <>
                <View style={styles.grid}>
                  <Pressable
                    accessibilityRole="button"
                    style={({ pressed }: { pressed: boolean }) => [styles.timeOption, !reminder && styles.optionActive, pressed && styles.pressed]}
                    onPress={() => chooseReminder(null)}
                  >
                    <Text style={styles.timeText}>بدون تذكير</Text>
                  </Pressable>
                  {REMINDER_OPTIONS.map((r) => (
                    <Pressable
                      key={`${r.hour}:${r.minute}`}
                      accessibilityRole="button"
                      style={({ pressed }: { pressed: boolean }) => [styles.timeOption, sameReminder(reminder, r) && styles.optionActive, pressed && styles.pressed]}
                      onPress={() => chooseReminder(r)}
                    >
                      <Text style={styles.timeText}>{reminderLabel(r)}</Text>
                    </Pressable>
                  ))}
                </View>
                {reminderMsg && <Text style={styles.hint}>{reminderMsg}</Text>}
              </>
            )}
          </View>
        </>
      )}

      <Text style={styles.sectionTitle}>{wird ? '🔄 ابدأ خطة جديدة من اليوم' : '📅 اختر مدة الختمة'}</Text>
      <View style={styles.card}>
        <View style={styles.grid}>
          {PLAN_DAY_OPTIONS.map((days) => (
            <Pressable
              key={days}
              accessibilityRole="button"
              style={({ pressed }: { pressed: boolean }) => [styles.option, plan?.days === days && styles.optionActive, pressed && styles.pressed]}
              onPress={async () => setPlan(await startPlan(days))}
            >
              <Text style={styles.optionDays}>{toArabicNumerals(days)} يوم</Text>
              <Text style={styles.optionPages}>≈ {toArabicNumerals(Math.ceil(TOTAL_PAGES / days))} صفحة يوميًا</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.hint}>
          الخطة تبدأ من الصفحة الأولى، وورد كل يوم يطلع لك في الشاشة الرئيسية. تقدر تحط علامة الختمة 🔖 في صفحة المصحف عشان تعرف وين وصلت.
        </Text>
      </View>
    </ScrollView>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.backgroundLight },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  sectionTitle: {
    fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textMedium,
    textAlign: 'right', marginTop: SPACING.lg, marginBottom: SPACING.sm,
  },
  card: { backgroundColor: c.backgroundCard, borderRadius: RADIUS.md, borderWidth: 1, borderColor: c.cardBorder, padding: SPACING.md },
  big: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: c.textDark, textAlign: 'right' },
  line: { fontSize: FONT_SIZE.sm, color: c.textMedium, textAlign: 'right', marginTop: SPACING.sm, lineHeight: LINE_HEIGHT.body },
  row: { flexDirection: 'row-reverse', gap: SPACING.sm, marginTop: SPACING.md },
  primaryBtn: { flex: 1, backgroundColor: c.gold, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  primaryText: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textDark },
  secondaryBtn: { borderRadius: RADIUS.md, borderWidth: 1, borderColor: c.inputBorder, paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg, alignItems: 'center' },
  secondaryText: { fontSize: FONT_SIZE.sm, color: c.textMedium },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: SPACING.sm },
  option: { width: '31%', flexGrow: 1, alignItems: 'center', paddingVertical: SPACING.md, borderRadius: RADIUS.md, borderWidth: 1, borderColor: c.inputBorder },
  optionActive: { backgroundColor: c.selected, borderColor: c.gold },
  timeOption: { width: '22%', flexGrow: 1, alignItems: 'center', paddingVertical: SPACING.sm, borderRadius: RADIUS.md, borderWidth: 1, borderColor: c.inputBorder },
  timeText: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: c.textDark },
  optionDays: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: c.textDark },
  optionPages: { fontSize: FONT_SIZE.xs, color: c.textMuted, marginTop: SPACING.xs },
  hint: { fontSize: FONT_SIZE.xs, color: c.textMuted, textAlign: 'right', marginTop: SPACING.md, lineHeight: LINE_HEIGHT.body },
  pressed: { opacity: 0.7 },
});
