import { Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { HADITH, WELCOME } from '../data/hadith';
import { catalogItem } from '../data/catalog';
import { goalShort } from '../i18n';
import { addDays, fromKey, todayKey } from './dates';
import { activeGoals, dayComplete, excusedFor, goalStreak, mark, onItsDay, weekBlock } from './stats';

// Everything here runs on the phone: reminders are local notifications, nothing is sent to a server.

// Show reminders even when the app is open.
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: true }),
  });
} catch (e) {}

export const STREAK_ALERT = 7; // a streak this long gets its own "ends tonight" reminder
export const NUDGE_DAYS = [2, 5]; // gentle messages after this many days without opening the app
const NUDGE_TIME = { hour: 19, minute: 0 };
const MAX_PENDING = 60; // iOS keeps at most 64 scheduled notifications per app

export function parseTime(s, fallback) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s || '');
  if (!m) return fallback;
  return { hour: Math.min(23, +m[1]), minute: Math.min(59, +m[2]) };
}

export async function permissionStatus() {
  if (Platform.OS === 'web') return { granted: !(typeof window !== 'undefined' && window.__notifOff), canAskAgain: false }; // preview
  try {
    const cur = await Notifications.getPermissionsAsync();
    return { granted: !!cur.granted, canAskAgain: cur.canAskAgain !== false };
  } catch (e) {
    return { granted: true, canAskAgain: false };
  }
}

export async function ensurePermission() {
  if (Platform.OS === 'web') return false;
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    const req = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: true } });
    return !!req.granted;
  } catch (e) {
    return false;
  }
}

// "Turn on" on the Today card: ask if iOS still allows it, otherwise open the app's page in Settings.
export async function turnOnNotifications() {
  const st = await permissionStatus();
  if (st.granted) return true;
  if (st.canAskAgain) return ensurePermission();
  try { await Linking.openSettings(); } catch (e) {}
  return false;
}

// goals still to do on a day: daily goals not ticked, and weekly goals whose week is not met yet
export function goalsLeft(state, key) {
  if (state.excused && state.excused[key] === 'all') return [];
  return activeGoals(state, key).filter((g) => {
    if (excusedFor(state, g, key)) return false;
    if (g.freq === 'weekly') {
      if (!onItsDay(g, key)) return false;
      const b = weekBlock(g, state, key);
      return b.target > 0 && b.done < b.target && mark(state, g.id, key) !== 'd';
    }
    return mark(state, g.id, key) !== 'd';
  });
}

// the longest running streak (≥ STREAK_ALERT days) on a daily goal not ticked yet today
export function streakAtRisk(state, today) {
  let best = null;
  activeGoals(state, today).forEach((g) => {
    if (g.freq === 'weekly' || mark(state, g.id, today) === 'd' || excusedFor(state, g, today)) return;
    const n = goalStreak(g, state, today); // ends yesterday, since today is not ticked
    if (n >= STREAK_ALERT && (!best || n > best.n)) best = { goal: g, n };
  });
  return best;
}

const at = (key, time) => {
  const d = fromKey(key);
  d.setHours(time.hour, time.minute, 0, 0);
  return d;
};

// The full plan of notifications for the coming days, as plain data (so it can be tested without a phone).
// Called on launch, when the app comes back to the screen, and whenever goals, ticks or reminders change:
// each call replaces the previous plan.
export function planNotifications(state, t, now = new Date()) {
  const list = ((state.reminders || {}).list || []).filter((x) => x.on);
  if (!state.onboarded || !list.length) return [];
  const lang = state.lang === 'ar' ? 'ar' : 'en';
  const today = todayKey();
  const nameOf = (g) => goalShort(g, lang, catalogItem);
  const ref = (h) => (lang === 'ar' ? h.ar : h.en) + ' (' + (lang === 'ar' ? h.refAr : h.refEn) + ')';
  const days = Math.max(3, Math.min(14, Math.floor((MAX_PENDING - NUDGE_DAYS.length) / list.length)));
  const out = [];

  for (let d = 0; d < days; d++) {
    const key = addDays(today, d);
    const active = activeGoals(state, key);
    if (!active.length) continue; // journey not started yet, or over
    const left = goalsLeft(state, key);
    const isToday = d === 0;
    const complete = isToday && (dayComplete(state, key) === true || (state.excused && state.excused[key] === 'all'));
    const dayNo = Math.floor(fromKey(key).getTime() / 86400000);
    list.forEach((x, i) => {
      const time = parseTime(x.time, { hour: 7, minute: 0 });
      const date = at(key, time);
      if (date <= now) return;
      if (x.skipIfDone && (complete || (isToday && !left.length))) return; // the day is already ticked: stay quiet
      const am = time.hour < 12;
      const pool = HADITH.filter((h) => h.use.includes(am ? 'morning' : 'evening'));
      const hadith = ref(pool[(dayNo + i) % pool.length]);
      const linked = (x.goalIds || []).map((id) => state.goals.find((g) => g.id === id)).filter((g) => g && !g.archived);
      let title, body;
      if (x.kind === 'hadith') {
        const mid = HADITH.filter((h) => h.use.includes('midday'));
        const h = mid[((dayNo % mid.length) + mid.length) % mid.length];
        out.push({ kind: 'hadith', id: x.id, date, title: t('notifMiddayTitle'), body: (lang === 'ar' ? h.ar : h.en) + '\n— ' + (lang === 'ar' ? h.refAr : h.refEn), badge: left.length });
        return;
      }
      const risk = isToday && x.skipIfDone ? streakAtRisk(state, key) : null;
      if (risk) {
        title = t('notifStreakTitle', { n: risk.n, days: t('nDays', { n: risk.n }), goal: nameOf(risk.goal) });
        body = t('notifStreakBody');
      } else if (x.label || linked.length) {
        const names = linked.map(nameOf);
        title = x.label || names.join(' · ');
        body = x.label && names.length ? names.join(' · ') + '\n' + hadith : hadith;
      } else if (x.skipIfDone) {
        title = t('notifCheckinTitle');
        body = t('notifCheckinBody') + '\n' + hadith;
      } else if (am) {
        const names = left.map(nameOf);
        title = t('notifGoalsTitle');
        body = (names.length ? names.join(' · ') + '\n' : '') + hadith;
      } else {
        title = t('notifEveningTitle');
        body = hadith;
      }
      out.push({ kind: risk ? 'streak' : 'reminder', id: x.id, date, title, body, badge: left.length });
    });
  }

  // gentle nudges after a few days away; opening the app replans them, so they only arrive if it stays closed
  NUDGE_DAYS.forEach((n, i) => {
    const key = addDays(today, n);
    if (!activeGoals(state, key).length) return;
    out.push({
      kind: 'nudge', id: 'nudge' + n, date: at(key, NUDGE_TIME),
      title: t(i === 0 ? 'notifNudge1Title' : 'notifNudge2Title'),
      body: i === 0 ? ref(WELCOME) : t('notifNudge2Body'),
      badge: goalsLeft(state, key).length,
    });
  });
  return out.sort((a, b) => a.date - b.date).slice(0, MAX_PENDING);
}

// the number on the app icon: goals still to do today
export async function updateBadge(state) {
  if (Platform.OS === 'web') return;
  try {
    const n = state.onboarded ? goalsLeft(state, todayKey()).length : 0;
    await Notifications.setBadgeCountAsync(n);
  } catch (e) {}
}

let running = Promise.resolve();
export function scheduleReminders(state, t) {
  if (Platform.OS === 'web') return Promise.resolve();
  running = running.then(async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await updateBadge(state);
      const plan = planNotifications(state, t);
      if (!plan.length) return;
      const ok = await ensurePermission();
      if (!ok) return;
      for (const j of plan) {
        await Notifications.scheduleNotificationAsync({
          content: { title: j.title, body: j.body, badge: j.badge, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: j.date },
        });
      }
    } catch (e) {}
  });
  return running;
}
