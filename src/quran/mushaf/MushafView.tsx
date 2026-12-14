import React, { useCallback, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import type { ReaderCommand } from './hostPage';
import { useReader, MushafViewProps } from './useReader';

/**
 * 📖 نسخة الجوال (أندرويد وآيفون): صفحات المصحف داخل WebView،
 * وكل ملفاتها مضمّنة في التطبيق (تشتغل بدون إنترنت).
 */
export default function MushafView(props: MushafViewProps) {
  const webRef = useRef<WebView>(null);
  const deliver = useCallback((cmd: ReaderCommand) => {
    webRef.current?.injectJavaScript(`window.qmhReceive && window.qmhReceive(${JSON.stringify(cmd)}); true;`);
  }, []);
  const { html, handleRaw } = useReader(props, deliver);

  return (
    <WebView
      ref={webRef}
      source={{ html }}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      setSupportMultipleWindows={false}
      allowsLinkPreview={false}
      bounces={false}
      overScrollMode="never"
      style={[styles.webview, { backgroundColor: props.theme.background }]}
      onMessage={(e) => handleRaw(e.nativeEvent.data)}
    />
  );
}

const styles = StyleSheet.create({
  webview: { flex: 1 },
});
