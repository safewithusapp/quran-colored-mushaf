import React, { useEffect, useRef } from 'react';
import { useMushafPageState, MushafPageProps } from './useMushafPageState';

/**
 * 🌐 نسخة معاينة الويب (GitHub Pages): react-native-webview ما يدعم الويب
 * أصلًا ("React Native WebView does not support this platform")، فهنا
 * نستخدم iframe عادي من المتصفح بدل WebView، ونتواصل معه بـ postMessage
 * العادية (نفس الرسالة اللي hostPage.ts يرسلها، بس بجسر مختلف).
 */
export default function MushafPage(props: MushafPageProps) {
  const { html, height, handleData } = useMushafPageState(props);
  const iframeRef = useRef<any>(null);

  useEffect(() => {
    function onMessage(event: any) {
      // 🔒 نتأكد إن الرسالة جاية من نفس iframe بتاعنا (مو من نافذة ثانية)
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) {
        return;
      }
      try {
        handleData(JSON.parse(event.data));
      } catch {
        // رسالة مش JSON صالحة — نتجاهلها
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [handleData]);

  return (
    <iframe
      ref={iframeRef}
      // eslint-disable-next-line react/no-danger -- srcDoc نفسه هو محتوى الصفحة المبنية داخليًا
      srcDoc={html}
      title="mushaf"
      sandbox="allow-scripts"
      style={{
        width: '100%',
        height,
        border: 'none',
        display: 'block',
        background: 'transparent',
      }}
    />
  );
}
