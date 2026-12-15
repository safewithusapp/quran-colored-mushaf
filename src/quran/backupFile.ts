/**
 * 💾 backupFile (الجوال: أندرويد وآيفون)
 * الحفظ: نكتب الملف مؤقتًا ونفتح قائمة المشاركة (يحفظه القارئ في الملفات أو Drive أو يرسله لنفسه).
 * الاستعادة: القارئ يختار الملف من جواله.
 */
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { BACKUP_MAX_BYTES } from '@/store/backupFormat';

export async function saveBackupFile(fileName: string, json: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('sharing unavailable');
  const uri = `${FileSystem.cacheDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(uri, json);
  await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: 'احفظ النسخة الاحتياطية', UTI: 'public.json' });
}

/** يرجع نص الملف، أو null لو القارئ سكّر بدون ما يختار */
export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  if (asset.size !== undefined && asset.size > BACKUP_MAX_BYTES) throw new Error('too_big');
  return FileSystem.readAsStringAsync(asset.uri);
}
