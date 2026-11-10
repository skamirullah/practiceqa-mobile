import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/** Local notifications only (no push server): the System screen schedules one a few seconds ahead. */
export const notificationsSupported = Platform.OS !== "web";

if (notificationsSupported) {
  // Show the notification even while the app is open, so a test can see it either way.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export async function scheduleTestNotification(seconds: number) {
  if (Platform.OS === "android") {
    // AndroidImportance is exported at runtime; the lint rule can't read how the package declares it.
    // eslint-disable-next-line import/namespace
    await Notifications.setNotificationChannelAsync("default", { name: "Practice notifications", importance: Notifications.AndroidImportance.DEFAULT });
  }
  return Notifications.scheduleNotificationAsync({
    content: { title: "PracticeQA", body: "Your test run finished: 12 passed, 0 failed", data: { url: "/system?from=notification" } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, channelId: "default" },
  });
}
