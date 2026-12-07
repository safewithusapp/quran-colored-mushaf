import React, { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { hostPage, AyaAction } from '@/mushaf/hostPage';

const COLOR_ACTION_ID = 'colorize';

interface Props {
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
 * 📖 يعرض صفحة أو سورة من المصحف بنفس تخطيط وخط مصحف المدينة المطبوع الحقيقي،
 * معتمدًا على مكتبة quran-madina-html (رخصة وقف العامة) داخل WebView.
 * التلوين المخصص لكل آية يُحقن كـ CSS فوق نفس الصفحة، بدون المساس بالحروف.
 */
export default function MushafPage({
  page,
  sura,
  aya,
  textColor,
  backgroundColor,
  highlightColors,
  onRequestColor,
}: Props) {
  const [height, setHeight] = useState(400);

  const ayaActions: AyaAction[] = useMemo(
    () => [{ id: COLOR_ACTION_ID, title: 'لوّن الآية 🎨', order: 5 }],
    []
  );

  const html = useMemo(
    () =>
      hostPage({
        page,
        sura,
        aya,
        textColor,
        backgroundColor,
        ayaActions,
        highlightColors,
      }),
    // نعيد بناء الصفحة كاملة عند أي تغيير في الصفحة/السورة أو الألوان المحفوظة
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [page, sura, aya, JSON.stringify(highlightColors)]
  );

  const onMessage = (event: any) => {
    let data: any;
    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (data.kind === 'height' && typeof data.value === 'number' && data.value > 0) {
      setHeight(data.value);
    } else if (
      data.kind === 'action' &&
      data.value?.id === COLOR_ACTION_ID &&
      onRequestColor
    ) {
      onRequestColor(data.value.sura, data.value.aya);
    }
  };

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        source={{ html }}
        originWhitelist={['*']}
        javaScriptEnabled
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        style={styles.webview}
        onMessage={onMessage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  webview: {
    backgroundColor: 'transparent',
  },
});
