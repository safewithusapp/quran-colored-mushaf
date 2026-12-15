/**
 * 💾 backupFile (الويب): الحفظ = تنزيل الملف، والاستعادة = اختيار ملف من الجهاز
 */
import * as DocumentPicker from 'expo-document-picker';
import { BACKUP_MAX_BYTES } from '@/store/backupFormat';

export async function saveBackupFile(fileName: string, json: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json,.json', multiple: false });
  if (result.canceled || !result.assets?.length) return null;
  const file = result.assets[0].file;
  if (!file) return null;
  if (file.size > BACKUP_MAX_BYTES) throw new Error('too_big');
  return file.text();
}
