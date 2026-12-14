import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import DailyVerseModal from '@/parts/DailyVerseModal';
import ThemeToggle from '@/parts/ThemeToggle';
import type { AppColorsType } from '@/theme/colors';
import { useTheme, useThemedStyles } from '@/theme';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, LINE_HEIGHT } from '@/theme';
import { ALL_CHAPTERS, BASMALA_TEXT, getChapter } from '@/quran/verseService';
import { QURAN_FONT } from '@/theme/fonts';
import { getSurahForPage } from '@/quran/pageService';
import { getLastPage, getKhatmah, khatmahPercent, KhatmahMark, getPlan } from '@/store/readingService';
import { KhatmahPlan, localDateString, todayWird } from '@/store/khatmahPlan';
import { toArabicNumerals } from '@/theme/fonts';

// 📊 أرقام المصحف: السور من الفهرس، والأجزاء والصفحات ثابتة في مصحف المدينة
const TOTAL_JUZ = 30;
const TOTAL_PAGES = 604;

// ⭐ سور الوصول السريع: نختار الرقم والإيموجي فقط، والاسم وعدد الآيات من الفهرس
const QUICK_ACCESS: { id: number; emoji: string }[] = [
  { id: 1,   emoji: '🌟' },
  { id: 2,   emoji: '📖' },
  { id: 18,  emoji: '🏔️' },
  { id: 36,  emoji: '💚' },
  { id: 55,  emoji: '✨' },
  { id: 67,  emoji: '👑' },
  { id: 112, emoji: '☝️' },
  { id: 114, emoji: '🤲' },
];

interface QuickAccessSurah {
  id:          number;
  name:        string;
  totalVerses: number;
  emoji:       string;
}

const QUICK_ACCESS_SURAHS: QuickAccessSurah[] = QUICK_ACCESS.map(({ id, emoji }) => {
  const ch = getChapter(id)!;
  return { id, name: ch.name, totalVerses: ch.total_verses, emoji };
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🏠 الشاشة الرئيسية
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function HomeScreen() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [showDaily, setShowDaily] = useState(true);
  const navigation = useNavigation<any>();

  const openInMushaf = (surahId: number, verse: number) => {
    navigation.navigate('SurahReader', { surahId, scrollToVerse: verse });
  };

  const goToSurah = (surahId: number) => {
    navigation.navigate('SurahReader', { surahId });
  };

  // 📌 آخر قراءة وعلامة الختمة: تتحدث كل ما رجعنا للشاشة الرئيسية
  const [lastPage, setLastPageState] = useState<number | null>(null);
  const [khatmah, setKhatmahState] = useState<KhatmahMark | null>(null);
  const [plan, setPlan] = useState<KhatmahPlan | null>(null);
  useFocusEffect(
    useCallback(() => {
      getLastPage().then(setLastPageState);
      getKhatmah().then(setKhatmahState);
      getPlan().then(setPlan);
    }, []),
  );
  // 📅 ورد اليوم: «تم» لو علامة الختمة (أو آخر صفحة) وصلت نهاية ورد اليوم
  const wird = plan ? todayWird(plan, localDateString(new Date()), TOTAL_PAGES) : null;
  const reached = khatmah?.page ?? lastPage ?? 0;
  const wirdDetail = !wird
    ? 'اختر مدة ختمتك، ونقسّم لك المصحف وردًا كل يوم'
    : wird.ended
      ? 'انتهت مدة الخطة 🤲🏻 ابدأ خطة جديدة'
      : `اليوم ${toArabicNumerals(wird.day)} من ${toArabicNumerals(wird.totalDays)} · صفحة ${toArabicNumerals(wird.fromPage)} إلى ${toArabicNumerals(wird.toPage)}${reached >= wird.toPage ? ' · ✅ تم' : ''}`;
  const openPage = (page: number) => navigation.navigate('SurahReader', { page });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── رأس الصفحة ── */}
        <View style={styles.header}>
          <ThemeToggle style={styles.themeToggle} />
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="الإعدادات"
            style={({ pressed }: { pressed: boolean }) => [styles.settingsBtn, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </Pressable>
          {/* البسملة من نص المصحف المفحوص (الفاتحة ١)، بخط مصحف المدينة: لا تُكتب باليد */}
          <Text style={styles.bismillah}>{BASMALA_TEXT}</Text>
          <Text style={styles.appTitle}>القرآن الكريم</Text>
          <Text style={styles.appSubtitle}>المصحف الملوّن</Text>
        </View>

        {/* ── الأزرار الرئيسية ── */}
        <View style={styles.mainActions}>
          <Pressable
            style={({ pressed }: { pressed: boolean }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={() => navigation.navigate('SurahList')}
          >
            <Text style={styles.primaryBtnIcon}>📖</Text>
            <Text style={styles.primaryBtnText}>فتح المصحف</Text>
            <Text style={styles.primaryBtnSub}>١١٤ سورة · ٦٢٣٦ آية</Text>
          </Pressable>

          <Pressable
            style={({ pressed }: { pressed: boolean }) => [styles.secondaryBtn, pressed && styles.pressed]}
            onPress={() => setShowDaily(true)}
          >
            <Text style={styles.secondaryBtnIcon}>🌙</Text>
            <Text style={styles.secondaryBtnText}>آية اليوم</Text>
          </Pressable>
        </View>

        {/* ── البحث في القرآن ── */}
        <Pressable
          style={({ pressed }: { pressed: boolean }) => [styles.searchBtn, pressed && styles.pressed]}
          onPress={() => navigation.navigate('Search')}
        >
          <Text style={styles.searchBtnText}>🔍  ابحث في آيات القرآن</Text>
        </Pressable>

        {/* ── آياتي الملوّنة ── */}
        <Pressable
          style={({ pressed }: { pressed: boolean }) => [styles.searchBtn, pressed && styles.pressed]}
          onPress={() => navigation.navigate('Highlights', { tab: 'colors' })}
        >
          <Text style={styles.searchBtnText}>🎨  آياتي الملوّنة</Text>
        </Pressable>

        {/* ── ملاحظاتي ── */}
        <Pressable
          style={({ pressed }: { pressed: boolean }) => [styles.searchBtn, pressed && styles.pressed]}
          onPress={() => navigation.navigate('Highlights', { tab: 'notes' })}
        >
          <Text style={styles.searchBtnText}>📝  ملاحظاتي على الآيات</Text>
        </Pressable>

        {/* ── ورد الختمة ── */}
        <View style={styles.readingRow}>
          <ReadingCard
            icon="📅"
            title={wird ? 'ورد اليوم' : 'خطة ختمة'}
            detail={wirdDetail}
            onPress={() =>
              wird && !wird.ended
                ? openPage(reached >= wird.fromPage && reached < wird.toPage ? reached : wird.fromPage)
                : navigation.navigate('KhatmahPlan')
            }
          />
        </View>
        {wird && (
          <Pressable onPress={() => navigation.navigate('KhatmahPlan')} accessibilityRole="button">
            <Text style={styles.planLink}>⚙️ تعديل خطة الختمة</Text>
          </Pressable>
        )}

        {/* ── متابعة القراءة ── */}
        {(lastPage !== null || khatmah !== null) && (
          <View style={styles.readingRow}>
            {lastPage !== null && (
              <ReadingCard
                icon="📌"
                title="تابع القراءة"
                detail={`${getChapter(getSurahForPage(lastPage))?.name ?? ''} · صفحة ${lastPage}`}
                onPress={() => openPage(lastPage)}
              />
            )}
            {khatmah !== null && (
              <ReadingCard
                icon="🔖"
                title="علامة الختمة"
                detail={`صفحة ${khatmah.page} · ${khatmahPercent(khatmah.page)}٪ من الختمة`}
                onPress={() => openPage(khatmah.page)}
              />
            )}
          </View>
        )}

        {/* ── إحصائيات سريعة ── */}
        <View style={styles.statsRow}>
          <StatBadge label="سورة"  value={String(ALL_CHAPTERS.length)} />
          <StatBadge label="آية"   value="٦٢٣٦" />
          <StatBadge label="جزء"   value={String(TOTAL_JUZ)} />
          <StatBadge label="صفحة"  value={String(TOTAL_PAGES)} />
        </View>

        {/* ── الوصول السريع ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ وصول سريع</Text>
          <View style={styles.quickGrid}>
            {QUICK_ACCESS_SURAHS.map((s) => {
              const id = s.id;
              return <QuickCard key={id} surah={s} onPress={() => goToSurah(id)} />;
            })}
          </View>
        </View>

        {/* ── مساحة أسفل الصفحة ── */}
        <View style={{ height: SPACING.xxxl }} />
      </ScrollView>

      {/* ── موديل آية اليوم ── */}
      <DailyVerseModal
        visible={showDaily}
        onClose={() => setShowDaily(false)}
        onOpenInMushaf={openInMushaf}
      />
    </View>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📌 مكوّن: بطاقة متابعة القراءة / علامة الختمة
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ReadingCard({ icon, title, detail, onPress }: { icon: string; title: string; detail: string; onPress: () => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [styles.readingCard, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={styles.readingIcon}>{icon}</Text>
      <Text style={styles.readingTitle}>{title}</Text>
      <Text style={styles.readingDetail}>{detail}</Text>
    </Pressable>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔢 مكوّن: إحصائية صغيرة
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function StatBadge({ value, label }: { value: string; label: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.statBadge}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🃏 مكوّن: بطاقة وصول سريع للسورة
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function QuickCard({
  surah,
  onPress,
}: {
  key?: number;
  surah: QuickAccessSurah;
  onPress: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      style={({ pressed }: { pressed: boolean }) => [styles.quickCard, pressed && styles.quickCardPressed]}
      onPress={onPress}
    >
      <Text style={styles.quickEmoji}>{surah.emoji}</Text>
      <Text style={styles.quickName}>{surah.name}</Text>
      <Text style={styles.quickVerses}>{surah.totalVerses} آية</Text>
    </Pressable>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎨 الأنماط
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const makeStyles = (c: AppColorsType) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: c.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxxl,
  },

  // ── رأس الصفحة ──
  header: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  themeToggle: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    left: SPACING.lg,
    zIndex: 1,
  },
  settingsBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    right: SPACING.lg,
    zIndex: 1,
    paddingHorizontal: 4,
  },
  settingsIcon: {
    fontSize: 22,
  },
  bismillah: {
    fontFamily: QURAN_FONT,
    fontSize: FONT_SIZE.lg,
    color: c.gold,
    opacity: 0.9,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    lineHeight: LINE_HEIGHT.verse,
  },
  appTitle: {
    fontSize: FONT_SIZE.display,
    fontWeight: FONT_WEIGHT.bold,
    color: c.textLight,
    textAlign: 'center',
    lineHeight: 42,
  },
  appSubtitle: {
    fontSize: FONT_SIZE.lg,
    color: c.gold,
    marginTop: SPACING.xs,
    textAlign: 'center',
    opacity: 0.9,
  },

  // ── الأزرار الرئيسية ──
  searchBtn: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(214,165,74,0.3)',
  },
  searchBtnText: {
    color: c.textLight,
    fontSize: FONT_SIZE.md,
    textAlign: 'right',
  },
  readingRow: {
    flexDirection: 'row-reverse',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  planLink: {
    color: c.gold,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    marginTop: -SPACING.sm,
    marginBottom: SPACING.lg,
  },
  readingCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(214,165,74,0.3)',
  },
  readingIcon: {
    fontSize: 22,
    marginBottom: SPACING.xs,
  },
  readingTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: c.gold,
    textAlign: 'center',
  },
  readingDetail: {
    fontSize: FONT_SIZE.xs,
    color: c.textLight,
    opacity: 0.85,
    marginTop: 2,
    textAlign: 'center',
  },
  mainActions: {
    flexDirection: 'row-reverse',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  primaryBtn: {
    flex: 2,
    backgroundColor: c.gold,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  primaryBtnIcon: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  primaryBtnText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: c.background,
  },
  primaryBtnSub: {
    fontSize: FONT_SIZE.xs,
    color: c.background,
    opacity: 0.7,
    marginTop: 2,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(214,165,74,0.3)',
  },
  secondaryBtnIcon: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  secondaryBtnText: {
    fontSize: FONT_SIZE.sm,
    color: c.textLight,
    fontWeight: FONT_WEIGHT.medium,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },

  // ── إحصائيات ──
  statsRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(214,165,74,0.15)',
  },
  statBadge: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: c.gold,
    lineHeight: 28,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: c.textLight,
    opacity: 0.6,
    marginTop: 2,
  },

  // ── قسم الوصول السريع ──
  section: {
    marginHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: c.textLight,
    textAlign: 'right',
    marginBottom: SPACING.md,
    opacity: 0.85,
  },
  quickGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  quickCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  quickCardPressed: {
    backgroundColor: 'rgba(214,165,74,0.15)',
    borderColor: c.gold,
  },
  quickEmoji: {
    fontSize: 22,
    marginBottom: SPACING.xs,
  },
  quickName: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: c.textLight,
    textAlign: 'center',
  },
  quickVerses: {
    fontSize: FONT_SIZE.xs,
    color: c.gold,
    marginTop: 2,
    opacity: 0.8,
  },
});
