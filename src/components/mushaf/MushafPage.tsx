import React from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { useMushafPageState, MushafPageProps } from './useMushafPageState';
// 🕌 نسخة الجوال — تستخدم WebView الحقيقي

/**
 * 📖 نسخة الجوال (iOS/Android): تعرض صفحة المصحف داخل WebView حقيقي،
 * وتتواصل معه عبر window.ReactNativeWebView.postMessage.
 */
export default function MushafPage(props: MushafPageProps) {
  const { html, height, handleData } = useMushafPageState(props);

  const onMessage = (event: any) => {
    try {
      handleData(JSON.parse(event.nativeEvent.data));
    } catch {
      // تجاهل أي رسالة مش JSON صالحة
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
