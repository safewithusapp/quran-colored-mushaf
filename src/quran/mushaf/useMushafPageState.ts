import { useMemo, useState, useCallback } from 'react';
import { hostPage, AyaAction, HostPageConfig } from '@/quran/mushaf/hostPage';

export const COLOR_ACTION_ID = 'colorize';

export interface MushafPageProps {
  /** إما رقم صفحة من المصحف (١-٦٠٤) أو سورة كاملة */
  page?: number;
  sura?: number;
  aya?: string;
  textColor?: string;
  backgroundColor?: string;
  /** { "2:255": "#FFCC80" } */
  highlightColors?: Record<string, string>;
  /** تُستدعى لما يضغط المستخدم زر 🎨 داخل نافذة الآية */
  onRequestColor?: (surah: number, verse: number) => void;
}

/**
 * 🧠 المنطق المشترك بين نسخة الجوال (WebView) ونسخة الويب (iframe):
 * يبني صفحة الـHTML، ويتابع ارتفاعها، ويحوّل ضغطة "لوّن الآية" لدالة onRequestColor.
 * الفرق الوحيد بين النسختين هو "كيف" توصل الرسالة (message bridge) — موضّح بالملفين
 * MushafPage.tsx (جوال) و MushafPage.web.tsx (ويب).
 */
export function useMushafPageState({
  page,
  sura,
  aya,
  textColor,
  backgroundColor,
  highlightColors,
  onRequestColor,
}: MushafPageProps) {
  const [height, setHeight] = useState(400);

  const ayaActions: AyaAction[] = useMemo(
    () => [{ id: COLOR_ACTION_ID, title: 'لوّن الآية 🎨', order: 5 }],
    []
  );

  const config: HostPageConfig = {
    page,
    sura,
    aya,
    textColor,
    backgroundColor,
    ayaActions,
    highlightColors,
  };

  const html = useMemo(
    () => hostPage(config),
    // نعيد بناء الصفحة كاملة عند أي تغيير في الصفحة/السورة أو الألوان المحفوظة
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [page, sura, aya, JSON.stringify(highlightColors)]
  );

  const handleData = useCallback(
    (data: any) => {
      if (!data) return;
      if (data.kind === 'height' && typeof data.value === 'number' && data.value > 0) {
        setHeight(data.value);
      } else if (
        data.kind === 'action' &&
        data.value?.id === COLOR_ACTION_ID &&
        onRequestColor
      ) {
        onRequestColor(data.value.sura, data.value.aya);
      }
    },
    [onRequestColor]
  );

  return { html, height, handleData };
}
