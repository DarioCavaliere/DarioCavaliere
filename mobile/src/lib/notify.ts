// "New recipe" notifications, worked out on the phone itself: no server, no push token, nothing sent about the person.
// When they're on, the iPhone wakes the app in the background now and then (it picks the time, often overnight),
// the app downloads the recipe list from daddolo.com and, if there are recipes it hasn't seen before,
// shows a notification. Tapping it opens the recipe.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { fetchFeed, type Recipe } from './recipes';

const TASK = 'daddolo-new-recipes';
const ON_KEY = 'daddolo-notify';
const SEEN_KEY = 'daddolo-seen-recipes';
const EVERY = 6 * 60;   // ask iOS for a check at most every 6 hours (minutes); it decides the real time
export const NOTIFY_SUPPORTED = Platform.OS !== 'web';

async function getSeen(): Promise<Set<string>> {
  try { const s = await AsyncStorage.getItem(SEEN_KEY); return new Set(s ? JSON.parse(s) as string[] : []); } catch { return new Set(); }
}
/** remember these recipes as already known, so they never trigger a notification (called whenever the app loads the list) */
export async function markSeen(recipes: Recipe[]) {
  if (!recipes.length) return;
  const seen = await getSeen(), before = seen.size;
  recipes.forEach(r => seen.add(r.id));
  if (seen.size !== before) await AsyncStorage.setItem(SEEN_KEY, JSON.stringify([...seen])).catch(() => {});
}

/** the background check: new recipes since last time → one notification */
export async function checkForNew(): Promise<boolean> {
  if ((await AsyncStorage.getItem(ON_KEY)) !== '1') return true;
  const fresh = await fetchFeed();
  if (!fresh) return false;
  const seen = await getSeen();
  if (!seen.size) { await markSeen(fresh); return true; }   // first check: only learn what's there
  const added = fresh.filter(r => !seen.has(r.id));
  if (added.length) {
    const one = added.length === 1;
    const names = added.slice(0, 3).map(r => r.title).join(', ') + (added.length > 3 ? ' and more' : '');
    await Notifications.scheduleNotificationAsync({
      content: {
        title: one ? 'New on Daddolo' : `${added.length} new recipes on Daddolo`,
        body: one ? `${added[0].title}: ${added[0].summary}` : names,
        data: { id: one ? added[0].id : null },
        sound: 'default',
      },
      trigger: null,
    });
  }
  await markSeen(fresh);
  return true;
}

if (NOTIFY_SUPPORTED) {
  // must be defined when the file loads, so iOS can run it while the app is closed
  TaskManager.defineTask(TASK, async () => {
    try { return (await checkForNew()) ? BackgroundTask.BackgroundTaskResult.Success : BackgroundTask.BackgroundTaskResult.Failed; }
    catch { return BackgroundTask.BackgroundTaskResult.Failed; }
  });
  // a notification that arrives while the app is open still shows as a banner
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

/** on only when the switch is on AND the iPhone still allows notifications (they can be turned off in Settings) */
export async function notifyIsOn(): Promise<boolean> {
  if (!NOTIFY_SUPPORTED) return false;
  try {
    if ((await AsyncStorage.getItem(ON_KEY)) !== '1') return false;
    return (await Notifications.getPermissionsAsync()).granted;
  } catch { return false; }
}

/** turn on: asks the iPhone's permission the first time. 'denied' when notifications are blocked in Settings */
export async function enableNotify(known: Recipe[]): Promise<'on' | 'denied' | 'unavailable'> {
  if (!NOTIFY_SUPPORTED) return 'unavailable';
  let perm = await Notifications.getPermissionsAsync();
  if (!perm.granted && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  if (!perm.granted) return 'denied';
  if ((await BackgroundTask.getStatusAsync()) !== BackgroundTask.BackgroundTaskStatus.Available) return 'unavailable';
  await markSeen(known);   // what's in the app now is not "new"
  await AsyncStorage.setItem(ON_KEY, '1');
  if (!(await TaskManager.isTaskRegisteredAsync(TASK))) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: EVERY });
  return 'on';
}

export async function disableNotify() {
  await AsyncStorage.setItem(ON_KEY, '0').catch(() => {});
  if (NOTIFY_SUPPORTED && await TaskManager.isTaskRegisteredAsync(TASK).catch(() => false)) await BackgroundTask.unregisterTaskAsync(TASK).catch(() => {});
}
