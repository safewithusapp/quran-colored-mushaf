/**
 * 📖 MushafScreen — شاشة قراءة المصحف: صفحات مصحف المدينة الحقيقية (٦٠٤ صفحة)
 *
 *  [‹]  البقرة  │  الجزء الأول
 *  ┌───────────────────────────┐
 *  │   صفحة المصحف كما هي في    │  ← سحب يمين/يسار بين الصفحات
 *  │   المطبوع، سطرًا بسطر       │  ← اضغط على آية: «لوّن الآية 🎨»
 *  └───────────────────────────┘
 *       اضغط على آية: لوّن، ملاحظة 📝، علامة 📑، «شارك صورة 🖼️» أو «انسخ 📋»
 *               ٢
 *
 * 💡 الشاشة تبقى مضيئة طول ما المصحف مفتوح.
 * النص والخط وتقسيم الصفحات كلها مضمّنة في التطبيق (بدون إنترنت)، من مصدر واحد مفحوص.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import MushafView from '@/quran/mushaf/MushafView';
import { getChapter } from '@/quran/verseService';
import { TOTAL_PAGES, clampPage, getPageForVerse, getSurahForPage, getJuzForPage } from '@/quran/pageService';
import ColorPickerSheet from '@/parts/ColorPickerSheet';
import ReaderHeader from '@/parts/ReaderHeader';
import NoteSheet from '@/parts/NoteSheet';
import PageScrubber from '@/parts/PageScrubber';
import RibbonSheet from '@/parts/RibbonSheet';
import { chromeShown } from '@/quran/mushaf/pageTap';
import { RIBBONS, RibbonId, ribbonsOnPage } from '@/store/ribbons';
import { RibbonMarks, clearRibbon, getRibbons, setRibbon } from '@/store/ribbonService';
import { getAllNotes, saveNote, deleteNote } from '@/store/notesService';
import { shareVerseImage } from '@/quran/shareImage';
import { toggleBookmark } from '@/store/bookmarkService';
import * as Clipboard from 'expo-clipboard';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { toArabicNumerals } from '@/theme/fonts';
import { loadAllHighlights, saveHighlight, clearHighlight } from '@/store/highlightService';
import { getKhatmah, setKhatmah, clearKhatmah, setLastPage, KhatmahMark } from '@/store/readingService';
import { useTheme } from '@/theme';
import PageTextView from '@/parts/PageTextView';
import { getTextMode, setTextMode as saveTextMode } from '@/store/settingsService';
import type { RootStackParamList } from '@/navigation/AppNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type ReaderRoute = RouteProp<RootStackParamList, 'SurahReader'>;

/** صفحة البداية: رقم صفحة صريح، أو صفحة الآية/السورة المطلوبة (بدون أي منهما: الصفحة ١) */
export function startPage(params?: RootStackParamList['SurahReader']): number {
  if (params?.page) return clampPage(params.page);
  if (params?.surahId) return getPageForVerse(params.surahId, params.scrollToVerse ?? 1);
  return 1;
}

export default function MushafScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<ReaderRoute>();
  const { colors, isDark } = useTheme();

  const initialPage = useMemo(() => startPage(route.params), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [page, setPage] = useState(initialPage);
  const [highlights, setHighlights] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<{ sura: number; aya: number } | null>(null);

  const [khatmah, setKhatmahMark] = useState<KhatmahMark | null>(null);

  // 🎚️ شريط الصفحات: الانتقال لصفحة، وزر ↩ يرجع للصفحة اللي كنت فيها قبل آخر انتقال
  const [goTo, setGoTo] = useState<number | undefined>(undefined);
  const [returnPage, setReturnPage] = useState<number | null>(null);
  useEffect(() => {
    if (goTo === undefined) return;
    const t = setTimeout(() => setGoTo(undefined), 0); // عشان نقدر نطلب نفس الصفحة مرة ثانية
    return () => clearTimeout(t);
  }, [goTo]);
  const jumpTo = useCallback((target: number, from: number) => {
    setReturnPage(from);
    setGoTo(target);
    setPage(clampPage(target)); // وضع «النص» ما فيه صفحة مصحف ترد برقم الصفحة، فنحدّثه هنا
  }, []);

  // 🔠 وضع «النص»: آيات نفس الصفحة بالحجم اللي يختاره القارئ (صفحة المصحف تبقى مثل ما هي)
  const [textMode, setTextModeState] = useState(false);
  useEffect(() => { getTextMode().then(setTextModeState); }, []);
  const toggleTextMode = useCallback(() => {
    const next = !textMode;
    setTextModeState(next);
    saveTextMode(next);
    if (!next) setGoTo(page); // نرجع لصفحة المصحف على نفس الصفحة اللي كنت تقرأها
  }, [textMode, page]);

  // 🎀 الفواصل: أربع شرائط ملوّنة، كل وحدة على صفحة
  const [ribbons, setRibbons] = useState<RibbonMarks | null>(null);
  const [showRibbons, setShowRibbons] = useState(false);
  useEffect(() => { getRibbons().then(setRibbons); }, []);
  const ribbonColorsHere = useMemo(
    () => (ribbons ? ribbonsOnPage(ribbons, page).map((id) => RIBBONS.find((r) => r.id === id)!.color) : []),
    [ribbons, page],
  );
  const placeRibbon = useCallback(async (id: RibbonId) => {
    await setRibbon(id, page);
    setRibbons(await getRibbons());
  }, [page]);
  const removeRibbon = useCallback(async (id: RibbonId) => {
    await clearRibbon(id);
    setRibbons(await getRibbons());
  }, []);
  const goToRibbon = useCallback((id: RibbonId) => {
    const target = ribbons?.[id]?.page;
    if (!target) return;
    setShowRibbons(false);
    jumpTo(target, page);
  }, [ribbons, page, jumpTo]);

  // 📑 رسالة قصيرة بعد إضافة/إزالة علامة (تختفي بعد ثانيتين)
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);
  const handleBookmark = useCallback(async (sura: number, aya: number) => {
    const added = await toggleBookmark(sura, aya);
    setToast(added ? '📑 أُضيفت العلامة، تلقاها في «آياتي»' : 'انشالت العلامة');
  }, []);

  // 📝 الملاحظات: "سورة:آية" → النص
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteFor, setNoteFor] = useState<{ sura: number; aya: number } | null>(null);
  const reloadNotes = useCallback(async () => {
    const all = await getAllNotes();
    setNotes(Object.fromEntries(all.map((n) => [`${n.surahId}:${n.verse}`, n.text])));
  }, []);
  const noteKeys = useMemo(() => Object.keys(notes), [notes]);

  useEffect(() => {
    loadAllHighlights().then(setHighlights);
    getKhatmah().then(setKhatmahMark);
    reloadNotes();
  }, [reloadNotes]);

  // 💡 الشاشة تبقى مضيئة طول ما المصحف مفتوح (وترجع طبيعية لما تطلع منه)
  useEffect(() => {
    const tag = 'mushaf-reader';
    activateKeepAwakeAsync(tag).catch(() => {}); // بعض المتصفحات ما تدعمها: نكمل عادي
    return () => {
      deactivateKeepAwake(tag).catch(() => {});
    };
  }, []);

  // 📌 آخر قراءة: تنحفظ تلقائيًا كل ما تغيّرت الصفحة
  useEffect(() => {
    setLastPage(page);
  }, [page]);

  // 🔖 زر الختمة: يضع العلامة على الصفحة الحالية، أو يشيلها لو هي عليها
  const toggleKhatmah = useCallback(async () => {
    if (khatmah?.page === page) {
      await clearKhatmah();
      setKhatmahMark(null);
    } else {
      setKhatmahMark(await setKhatmah(page));
    }
  }, [khatmah, page]);

  const readerTheme = useMemo(
    () => ({
      paper: colors.backgroundLight,
      ink: colors.textVerse,
      background: colors.backgroundCard,
      muted: colors.textMuted,
    }),
    [colors],
  );

  const handlePick = useCallback(
    async (color: string) => {
      if (!selected) return;
      await saveHighlight(selected.sura, selected.aya, color);
      setHighlights(await loadAllHighlights());
      setSelected(null);
    },
    [selected],
  );

  const handleClear = useCallback(async () => {
    if (!selected) return;
    await clearHighlight(selected.sura, selected.aya);
    setHighlights(await loadAllHighlights());
    setSelected(null);
  }, [selected]);

  const surahName = getChapter(getSurahForPage(page))?.name ?? '';

  // 📖 وضع القراءة الكاملة: ضغطة على مكان فاضي في الصفحة تخفي الأزرار، وضغطة ثانية ترجعها
  const [chromeHidden, setChromeHidden] = useState(false);
  const showChrome = chromeShown(chromeHidden, {
    sheet: selected !== null || noteFor !== null || showRibbons,
    textMode,
  });
  const tapHintShown = useRef(false);
  const handlePageTap = useCallback(() => {
    const hide = !chromeHidden;
    setChromeHidden(hide);
    if (hide && !tapHintShown.current) {
      tapHintShown.current = true;
      setToast('📖 اضغط على الصفحة مرة ثانية ترجع الأزرار');
    }
  }, [chromeHidden]);

  return (
    <View style={[styles.root, { backgroundColor: colors.backgroundCard }]}>
      <StatusBar hidden={!showChrome} barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.backgroundCard} translucent={false} />

      {showChrome && (
      <ReaderHeader
        surahName={surahName}
        juzNumber={getJuzForPage(page)}
        onBack={() => navigation.goBack()}
        bookmarked={khatmah?.page === page}
        onBookmark={toggleKhatmah}
        textMode={textMode}
        onToggleText={toggleTextMode}
        onRibbons={() => { setSelected(null); setNoteFor(null); setShowRibbons((v) => !v); }}
        ribbonColorsHere={ribbonColorsHere}
      />
      )}

      {/* صفحة المصحف تبقى بمقاسها تحت وضع «النص»، عشان ترجع لها على طول وبنفس حجمها */}
      <View style={styles.pageArea}>
        <MushafView
          initialPage={initialPage}
          totalPages={TOTAL_PAGES}
          theme={readerTheme}
          colors={highlights}
          goToPage={goTo}
          onPageChange={setPage}
          onPageTap={handlePageTap}
          onColorRequest={(sura, aya) => { setNoteFor(null); setShowRibbons(false); setSelected({ sura, aya }); }}
          notes={noteKeys}
          onNoteRequest={(sura, aya) => { setSelected(null); setShowRibbons(false); setNoteFor({ sura, aya }); }}
          onBookmarkRequest={handleBookmark}
          onCopyText={(text) => {
            Clipboard.setStringAsync(text)
              .then(() => setToast('📋 نُسخت الآية'))
              .catch(() => setToast('ما قدرنا ننسخ الآية، جرّب مرة ثانية'));
          }}
          onShareImage={(fileName, dataUrl) => {
            shareVerseImage(fileName, dataUrl).catch(() =>
              Alert.alert('ما قدرنا نشارك الصورة', 'جرّب مرة ثانية'),
            );
          }}
        />
        {textMode && (
          <View style={StyleSheet.absoluteFill}>
            <PageTextView
              page={page}
              totalPages={TOTAL_PAGES}
              highlights={highlights}
              notes={noteKeys}
              onVersePress={(sura, aya) => { setNoteFor(null); setShowRibbons(false); setSelected({ sura, aya }); }}
              onPageChange={(p) => setPage(clampPage(p))}
            />
          </View>
        )}
      </View>

      {showRibbons && ribbons !== null && (
        <RibbonSheet
          page={page}
          marks={ribbons}
          surahNameForPage={(p) => getChapter(getSurahForPage(p))?.name ?? ''}
          onPlace={placeRibbon}
          onGo={goToRibbon}
          onRemove={removeRibbon}
          onClose={() => setShowRibbons(false)}
        />
      )}

      {showChrome && noteFor === null && selected === null && !showRibbons && (
        <PageScrubber
          page={page}
          totalPages={TOTAL_PAGES}
          surahNameForPage={(p) => getChapter(getSurahForPage(p))?.name ?? ''}
          onSeek={(target) => jumpTo(target, page)}
          returnPage={returnPage}
          onReturn={() => returnPage !== null && jumpTo(returnPage, page)}
        />
      )}

      {noteFor !== null && (
        <NoteSheet
          title={`${getChapter(noteFor.sura)?.name ?? ''} · آية ${toArabicNumerals(noteFor.aya)}`}
          initialText={notes[`${noteFor.sura}:${noteFor.aya}`] ?? ''}
          onCancel={() => setNoteFor(null)}
          onSave={async (text) => {
            await saveNote(noteFor.sura, noteFor.aya, text);
            await reloadNotes();
            setNoteFor(null);
          }}
          onDelete={async () => {
            await deleteNote(noteFor.sura, noteFor.aya);
            await reloadNotes();
            setNoteFor(null);
          }}
        />
      )}

      {selected !== null && (
        <View style={{ backgroundColor: colors.backgroundLight }}>
          <Pressable onPress={() => setSelected(null)} hitSlop={10} style={styles.cancel}>
            <Text style={{ color: colors.textMedium }}>إلغاء ✕</Text>
          </Pressable>
          <ColorPickerSheet onPick={handlePick} onClear={handleClear} />
        </View>
      )}

      {toast !== null && (
        <View style={styles.toast} pointerEvents="none" accessibilityLiveRegion="polite">
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pageArea: { flex: 1 },
  cancel: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingTop: 10 },
  toast: {
    position: 'absolute', bottom: 40, alignSelf: 'center', maxWidth: '90%',
    backgroundColor: 'rgba(15,61,36,0.92)', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10,
  },
  toastText: { color: '#FFFFFF', fontSize: 14, textAlign: 'center' },
});
