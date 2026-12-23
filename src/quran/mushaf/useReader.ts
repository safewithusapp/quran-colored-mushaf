import { useCallback, useEffect, useMemo, useRef } from 'react';
import { readerPage, parseReaderEvent, ReaderCommand, ReaderEvent, ReaderTheme } from './hostPage';
import { getVerse } from '../verseService';
import { buildShareCard, buildCopyText } from '../shareCard';

export interface MushafViewProps {
  /** الصفحة اللي يفتح عليها القارئ (١ إلى ٦٠٤) */
  initialPage: number;
  totalPages: number;
  theme: ReaderTheme;
  /** ألوان الآيات المحفوظة: "سورة:آية" → لون */
  colors: Record<string, string>;
  /** لما يطلب التطبيق الانتقال لصفحة معيّنة (من الفهرس مثلًا) */
  goToPage?: number;
  onPageChange?: (page: number) => void;
  onColorRequest?: (sura: number, aya: number) => void;
  /** الآيات اللي عليها ملاحظة ("سورة:آية") */
  notes?: string[];
  onNoteRequest?: (sura: number, aya: number) => void;
  onBookmarkRequest?: (sura: number, aya: number) => void;
  /** «انسخ 📋»: النص الجاهز للنسخ (من النص المفحوص) */
  onCopyText?: (text: string) => void;
  /** صورة الآية جاهزة للمشاركة (PNG) */
  onShareImage?: (fileName: string, dataUrl: string) => void;
  /** 📖 ضغطة على مكان فاضي في الصفحة (تخفي الأزرار أو ترجعها) */
  onPageTap?: () => void;
}

/**
 * 🧠 المنطق المشترك بين نسخة الجوال (WebView) ونسخة الويب (iframe):
 * يبني صفحة القارئ مرة وحدة، ويرتب الرسائل ذهابًا وإيابًا.
 * send(): ترسل أمرًا للصفحة (تنتظر لين تجهز الصفحة).
 */
export function useReader(props: MushafViewProps, deliver: (cmd: ReaderCommand) => void) {
  const { initialPage, totalPages, theme, colors, notes, goToPage, onPageChange, onColorRequest, onNoteRequest, onBookmarkRequest, onCopyText, onShareImage, onPageTap } = props;

  // الصفحة تُبنى مرة وحدة فقط: تغيّر الألوان أو الوضع الليلي أو الصفحة يوصل برسالة، بدون إعادة تحميل
  const html = useMemo(
    () => readerPage({ initialPage, totalPages, theme, colorActionTitle: 'لوّن الآية 🎨', noteActionTitle: 'ملاحظة 📝', shareActionTitle: 'شارك صورة 🖼️', bookmarkActionTitle: 'علامة 📑', copyActionTitle: 'انسخ 📋' }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const ready = useRef(false);
  const queue = useRef<ReaderCommand[]>([]);
  const deliverRef = useRef(deliver);
  deliverRef.current = deliver;

  const send = useCallback((cmd: ReaderCommand) => {
    if (ready.current) deliverRef.current(cmd);
    else queue.current = [...queue.current.filter((c) => c.kind !== cmd.kind), cmd];
  }, []);

  useEffect(() => { send({ kind: 'colors', value: colors }); }, [colors, send]);
  useEffect(() => { send({ kind: 'theme', value: theme }); }, [theme, send]);
  useEffect(() => { send({ kind: 'notes', value: notes ?? [] }); }, [notes, send]);
  useEffect(() => { if (goToPage) send({ kind: 'goto', value: goToPage }); }, [goToPage, send]);

  const handlers = useRef({ onPageChange, onColorRequest, onNoteRequest, onBookmarkRequest, onCopyText, onShareImage, onPageTap });
  handlers.current = { onPageChange, onColorRequest, onNoteRequest, onBookmarkRequest, onCopyText, onShareImage, onPageTap };

  const handleRaw = useCallback((raw: unknown) => {
    const event: ReaderEvent | null = parseReaderEvent(raw);
    if (!event) return;
    if (event.kind === 'ready') {
      ready.current = true;
      const pending = queue.current;
      queue.current = [];
      pending.forEach((cmd) => deliverRef.current(cmd));
    } else if (event.kind === 'page') {
      handlers.current.onPageChange?.(event.value);
    } else if (event.kind === 'color') {
      handlers.current.onColorRequest?.(event.value.sura, event.value.aya);
    } else if (event.kind === 'note') {
      handlers.current.onNoteRequest?.(event.value.sura, event.value.aya);
    } else if (event.kind === 'bookmark') {
      handlers.current.onBookmarkRequest?.(event.value.sura, event.value.aya);
    } else if (event.kind === 'copy') {
      // 📋 النص المنسوخ يُؤخذ من النص المفحوص (مو من شاشة القارئ)
      const verse = getVerse(event.value.sura, event.value.aya);
      if (verse) handlers.current.onCopyText?.(buildCopyText(verse));
    } else if (event.kind === 'share') {
      // 🖼️ نص الآية يُرسل للصفحة من النص المفحوص (مو من شاشة القارئ)، والصفحة ترسم الصورة
      const verse = getVerse(event.value.sura, event.value.aya);
      if (verse) deliverRef.current({ kind: 'shareCard', value: buildShareCard(verse) });
    } else if (event.kind === 'shareImage') {
      handlers.current.onShareImage?.(event.value.fileName, event.value.dataUrl);
    } else if (event.kind === 'pageTap') {
      handlers.current.onPageTap?.();
    } else if (event.kind === 'error' && __DEV__) {
      console.warn('[mushaf]', event.value);
    }
  }, []);

  return { html, handleRaw };
}
