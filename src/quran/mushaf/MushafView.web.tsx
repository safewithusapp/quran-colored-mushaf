import React, { useCallback, useEffect, useRef } from 'react';
import type { ReaderCommand } from './hostPage';
import { useReader, MushafViewProps } from './useReader';

/**
 * 🌐 نسخة معاينة الويب: react-native-webview ما يدعم المتصفح،
 * فنستخدم iframe معزول (sandbox) ونتواصل معه بـ postMessage.
 */
export default function MushafView(props: MushafViewProps) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const deliver = useCallback((cmd: ReaderCommand) => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify(cmd), '*');
  }, []);
  const { html, handleRaw } = useReader(props, deliver);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      // 🔒 نقبل الرسائل من نافذة القارئ حقنا فقط
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      handleRaw(event.data);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [handleRaw]);

  return (
    <iframe
      ref={frameRef}
      srcDoc={html}
      title="mushaf"
      sandbox="allow-scripts"
      style={{ flex: 1, width: '100%', height: '100%', border: 'none', display: 'block', background: props.theme.background }}
    />
  );
}
