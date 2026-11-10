import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { notificationsSupported } from "@/lib/notifications";
import { screens } from "@/lib/screens";
import { colors } from "@/theme";

/** Tapping the practice notification opens the screen it names (the System screen). */
function useNotificationTaps() {
  const router = useRouter();
  useEffect(() => {
    if (!notificationsSupported) return;
    const open = (r: Notifications.NotificationResponse | null) => {
      const url = r?.notification.request.content.data?.url;
      if (typeof url === "string" && url.startsWith("/")) router.push(url as never);
    };
    open(Notifications.getLastNotificationResponse()); // the app was started by the tap
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [router]);
}

export default function RootLayout() {
  useNotificationTaps();
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerTransparent: false,
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.foreground,
          headerTitleStyle: { fontWeight: "800" },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: "PracticeQA Mobile" }} />
        {screens.map((s) => (
          <Stack.Screen key={s.id} name={s.id} options={{ title: s.title }} />
        ))}
        <Stack.Screen name="secure" options={{ title: "Secure area" }} />
        <Stack.Screen name="reset" options={{ title: "Resetting", headerShown: false }} />
      </Stack>
    </>
  );
}
