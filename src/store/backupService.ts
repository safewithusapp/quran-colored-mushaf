/**
 * 💾 backupService — إنشاء النسخة الاحتياطية واستعادتها
 * الألوان + الملاحظات + العلامات + الفواصل 🎀، من جوال القارئ لملف، ومن الملف للجوال.
 * الاستعادة تضيف اللي في الملف، وما تمسح أي شي ثاني موجود في الجوال.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import chapters from '@/quran/data/chapters.json';
import { BackupCounts, ParsedBackup, buildBackup, isBackupKey, parseBackup } from './backupFormat';

const VERSE_COUNTS = (chapters as { total_verses: number }[]).map((c) => c.total_verses);

/** نص ملف النسخة الاحتياطية */
export async function createBackupJson(): Promise<{ json: string; counts: BackupCounts }> {
  const keys = (await AsyncStorage.getAllKeys()).filter(isBackupKey);
  const stored = keys.length ? await AsyncStorage.multiGet(keys) : [];
  const json = buildBackup(stored as [string, string | null][], new Date().toISOString(), VERSE_COUNTS);
  const parsed = parseBackup(json, VERSE_COUNTS);
  return { json, counts: parsed.ok ? parsed.counts : { highlights: 0, notes: 0, bookmarks: 0, ribbons: 0 } };
}

/** يستعيد ملف نسخة احتياطية */
export async function restoreBackupJson(raw: string): Promise<ParsedBackup> {
  const parsed = parseBackup(raw, VERSE_COUNTS);
  if (parsed.ok && parsed.entries.length) await AsyncStorage.multiSet(parsed.entries);
  return parsed;
}
