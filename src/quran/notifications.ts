/**
 * 🔔 إشعار «آية اليوم» — ميزة نزيدها على تطبيق آية (هو ما فيه إشعارات تنبيه).
 *
 * كيف تشتغل (بساطة ع طول، بدون أي خادم/سيرفر، كل شي محلي على جوال المستخدم):
 * 1) كل ما المستخدم يفتح التطبيق، نتأكد إن فيه إشعار واحد "جاي" محجوز له.
 * 2) إذا ما فيه (أول مرة، أو الوقت المحجوز راح وفات)، نسحب آية جديدة ما
 *    تكررت، ونحجز إشعار محلي بوقت ثابت في اليوم (افتراضيًا 8:00 صباحًا
 *    بتوقيت جوال المستخدم نفسه — ما نعرف وين هو، والجوال يتكفل بالتوقيت).
 * 3) لما يضغط المستخدم على الإشعار، نفتحه مباشرة على نفس الآية بالمصحف.
 *
 * ليش محلي بدون سيرفر؟ لأنه مجاني 100% للأبد، وما يحتاج نجمع أي بيانات
 * عن المستخدم (رقم جهاز، توكن، إلخ) — يطابق تمامًا وعد المشروع
 * "صدقة جارية، بدون جمع بيانات، بدون تكاليف".
 */
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getNextDailyVerse, VerseRecord } from './dailyVerse';
import { WirdReminder, parseReminder } from '@/store/wirdReminder';

const NEXT_TRIGGER_KEY = 'notif:nextTriggerISO';
const NEXT_NOTIF_ID_KEY = 'notif:nextNotificationId';
const WIRD_REMINDER_KEY = 'settings:wirdReminder';
const WIRD_NOTIF_ID_KEY = 'notif:wirdNotificationId';

/** 🕗 الساعة الافتراضية للإشعار اليومي (بتوقيت جهاز المستخدم) */
export const DEFAULT_REMINDER_HOUR = 8;
export const DEFAULT_REMINDER_MINUTE = 0;

// 🖥️ حتى لو كان التطبيق مفتوح قدام المستخدم وقت الإشعار، نبيه يطلع ويرن
// (بس على الجوال؛ نسخة الويب ما تحتاج هالسلوك)
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/** 🙋🏻 نطلب إذن الإشعارات من المستخدم (مرة وحدة، النظام يتذكر رده) */
export async function requestNotificationPermissions(): Promise<boolean> {
  // 🌐 إشعارات الجوال (iOS/Android) بس — نسخة المعاينة على الويب نتجاوزها
  if (Platform.OS === 'web') return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-verse', {
      name: 'آية اليوم',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }

  return status === 'granted';
}

function nextOccurrence(hour: number, minute: number): Date {
  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return next;
}

/**
 * 🌙 يتأكد إن فيه دايمًا إشعار واحد محجوز بالمستقبل؛ إذا ما فيه (أول
 * مرة أو الوقت المحجوز فات)، يسحب آية جديدة ويحجز إشعار جديد.
 * ناديها عند فتح التطبيق (App.tsx) — خفيفة وسريعة، ما تكرر الحجز إذا
 * كان فيه وحدة محجوزة أصلاً.
 */
export async function ensureDailyVerseNotificationScheduled(): Promise<void> {
  const granted = await requestNotificationPermissions();
  if (!granted) return; // المستخدم رفض الإذن — نحترم قراره وما نسوي شي

  const storedTrigger = await AsyncStorage.getItem(NEXT_TRIGGER_KEY);
  if (storedTrigger && new Date(storedTrigger).getTime() > Date.now()) {
    return; // فيه إشعار جاي أصلاً، ما نحتاج نحجز وحدة ثانية
  }

  // نلغي أي إشعار قديم فات وقته (تنظيف)
  const oldId = await AsyncStorage.getItem(NEXT_NOTIF_ID_KEY);
  if (oldId) {
    await Notifications.cancelScheduledNotificationAsync(oldId).catch(() => {});
  }

  const verse: VerseRecord = await getNextDailyVerse();
  const triggerDate = nextOccurrence(DEFAULT_REMINDER_HOUR, DEFAULT_REMINDER_MINUTE);

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌙 آية اليوم',
      body: `${verse.t}\n\n﴿ ${verse.n} - آية ${verse.v} ﴾`,
      data: { surahId: verse.s, verseNum: verse.v },
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });

  await AsyncStorage.setItem(NEXT_TRIGGER_KEY, triggerDate.toISOString());
  await AsyncStorage.setItem(NEXT_NOTIF_ID_KEY, notificationId);
}

/** 🔔 وقت تذكير الورد المحفوظ، أو null لو مطفي */
export async function getWirdReminder(): Promise<WirdReminder | null> {
  return parseReminder(await AsyncStorage.getItem(WIRD_REMINDER_KEY));
}

/**
 * 📖 تذكير «ورد اليوم» — إشعار واحد يتكرر كل يوم بنفس الوقت.
 * null = نطفي التذكير. يرجع false لو الإشعارات مو متاحة (الويب، أو رفض الإذن).
 * نص الإشعار ثابت وما فيه أي آية.
 */
export async function setWirdReminder(reminder: WirdReminder | null): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const oldId = await AsyncStorage.getItem(WIRD_NOTIF_ID_KEY);
  if (oldId) {
    await Notifications.cancelScheduledNotificationAsync(oldId).catch(() => {});
    await AsyncStorage.removeItem(WIRD_NOTIF_ID_KEY);
  }

  if (!reminder) {
    await AsyncStorage.removeItem(WIRD_REMINDER_KEY);
    return true;
  }

  const granted = await requestNotificationPermissions();
  if (!granted) {
    await AsyncStorage.removeItem(WIRD_REMINDER_KEY);
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('wird', {
      name: 'تذكير الورد',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: '📖 ورد اليوم',
      body: 'وردك اليومي من المصحف بانتظارك',
      data: { openWird: true },
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reminder.hour,
      minute: reminder.minute,
      channelId: 'wird',
    },
  });

  await AsyncStorage.setItem(WIRD_REMINDER_KEY, JSON.stringify(reminder));
  await AsyncStorage.setItem(WIRD_NOTIF_ID_KEY, id);
  return true;
}

/** 👆🏻 لما يضغط المستخدم على الإشعار — نرجع له السورة والآية مرفقين بداخله */
export function addNotificationTapListener(
  onOpenVerse: (surahId: number, verseNum: number) => void,
  onOpenWird?: () => void
) {
  if (Platform.OS === 'web') {
    return { remove: () => {} };
  }

  return Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as
      | { surahId?: number; verseNum?: number; openWird?: boolean }
      | undefined;
    if (data?.openWird) {
      onOpenWird?.();
      return;
    }
    if (data?.surahId && data?.verseNum) {
      onOpenVerse(data.surahId, data.verseNum);
    }
  });
}
