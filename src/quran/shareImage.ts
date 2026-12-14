/**
 * 🖼️ shareImage (الجوال: أندرويد وآيفون)
 * يحفظ صورة الآية مؤقتًا في ذاكرة التطبيق، ويفتح قائمة المشاركة في الجوال (واتساب، صور، ...)
 */
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function shareVerseImage(fileName: string, dataUrl: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('sharing unavailable');
  const uri = `${FileSystem.cacheDirectory}${fileName}`;
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  await FileSystem.writeAsStringAsync(uri, base64, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'شارك الآية', UTI: 'public.png' });
}
