import { useCameraPermissions } from "expo-camera";
import * as Clipboard from "expo-clipboard";
import * as LocalAuthentication from "expo-local-authentication";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { AppState, Platform, Share, Text, View } from "react-native";
import { Line } from "@/components/kit";
import { Button, Card, Field, Intro, Row, Screen, text } from "@/components/ui";
import { notificationsSupported, scheduleTestNotification } from "@/lib/notifications";
import { space } from "@/theme";

const native = Platform.OS !== "web";

/**
 * Things the operating system owns: permission dialogs, notifications, biometrics, deep links,
 * the app going to the background, the clipboard and the share sheet. Most of these are drawn
 * outside the app, so tests drive them with Appium's system commands or the dialog's own buttons.
 */
export default function System() {
  const { code, from } = useLocalSearchParams<{ code?: string; from?: string }>();

  return (
    <Screen testID="system-screen">
      <Intro>System dialogs are outside the app&apos;s own views. Handle them with Appium&apos;s alert or mobile commands, or Maestro&apos;s permissions and tapOn by text.</Intro>
      {from === "notification" ? <Text testID="opened-from-notification" style={text.success}>Opened from the notification</Text> : null}
      <DeepLink code={code} />
      <Permissions />
      <NotificationCard />
      <Biometrics />
      <AppLifecycle />
      <ClipboardCard />
      <ShareCard />
    </Screen>
  );
}

function DeepLink({ code }: { code?: string }) {
  return (
    <Card title="Deep link">
      <Text style={text.muted}>Open practiceqa://system?code=HELLO to land here with a code.</Text>
      <Text testID="deep-link-code" style={code ? text.success : text.muted}>{code ? `Deep link code: ${code}` : "No code received"}</Text>
    </Card>
  );
}

function Permissions() {
  const [camera, requestCamera] = useCameraPermissions();
  const [location, setLocation] = useState<string>("undetermined");
  const [coords, setCoords] = useState<string | null>(null);
  const [notify, setNotify] = useState<string>(notificationsSupported ? "undetermined" : "unavailable");

  useEffect(() => {
    void Location.getForegroundPermissionsAsync().then((p) => setLocation(p.status)).catch(() => setLocation("unavailable"));
    if (notificationsSupported) void Notifications.getPermissionsAsync().then((p) => setNotify(p.status));
  }, []);

  async function locate() {
    try {
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords(`${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)}`);
    } catch (e) {
      setCoords(`Couldn't get location: ${(e as Error).message}`);
    }
  }

  return (
    <Card title="Permissions">
      <Row>
        <View style={{ flex: 1, flexDirection: "row", gap: space(1) }}><Text style={text.body}>Camera:</Text><Text testID="perm-camera-status" style={text.strong}>{camera?.status ?? "undetermined"}</Text></View>
        <Button testID="perm-camera-request" label="Ask" variant="outline" onPress={() => void requestCamera()} />
      </Row>
      <Row>
        <View style={{ flex: 1, flexDirection: "row", gap: space(1) }}><Text style={text.body}>Location:</Text><Text testID="perm-location-status" style={text.strong}>{location}</Text></View>
        <Button testID="perm-location-request" label="Ask" variant="outline" onPress={async () => setLocation((await Location.requestForegroundPermissionsAsync()).status)} />
      </Row>
      {location === "granted" ? (
        <View style={{ gap: space(2) }}>
          <Button testID="get-location" label="Get my location" variant="outline" onPress={() => void locate()} />
          {coords ? <Text testID="location-value" style={text.body}>{coords}</Text> : null}
          <Text style={text.muted}>Set the device location from your test (Appium setGeoLocation, or the emulator&apos;s controls) and check it here.</Text>
        </View>
      ) : null}
      <Row>
        <View style={{ flex: 1, flexDirection: "row", gap: space(1) }}><Text style={text.body}>Notifications:</Text><Text testID="perm-notifications-status" style={text.strong}>{notify}</Text></View>
        <Button testID="perm-notifications-request" label="Ask" variant="outline" disabled={!notificationsSupported} onPress={async () => setNotify((await Notifications.requestPermissionsAsync()).status)} />
      </Row>
    </Card>
  );
}

function NotificationCard() {
  const [scheduled, setScheduled] = useState<string | null>(null);
  return (
    <Card title="Notification">
      <Text style={text.muted}>Schedules a local notification 5 seconds from now. Send the app to the background, open the notification shade and tap it: the app opens here.</Text>
      <Button testID="schedule-notification" label="Notify me in 5 seconds" disabled={!notificationsSupported} onPress={async () => {
        try { await scheduleTestNotification(5); setScheduled("Scheduled: arrives in 5 seconds"); } catch (e) { setScheduled(`Couldn't schedule: ${(e as Error).message}`); }
      }} />
      {!notificationsSupported ? <Text style={text.muted}>Notifications need the Android or iOS app.</Text> : null}
      {scheduled ? <Text testID="notification-scheduled" style={text.body}>{scheduled}</Text> : null}
    </Card>
  );
}

function Biometrics() {
  const [hardware, setHardware] = useState<boolean | null>(null);
  const [enrolled, setEnrolled] = useState<boolean | null>(null);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (!native) return;
    void LocalAuthentication.hasHardwareAsync().then(setHardware);
    void LocalAuthentication.isEnrolledAsync().then(setEnrolled);
  }, []);

  async function auth() {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: "Confirm it's you", cancelLabel: "Cancel", disableDeviceFallback: true });
    setResult(r.success ? "Authenticated" : `Not authenticated (${r.error})`);
    setEnrolled(await LocalAuthentication.isEnrolledAsync());
  }

  return (
    <Card title="Biometrics">
      <Text style={text.muted}>Face ID or fingerprint. On a simulator or emulator, enrol and send a match or a non-match from your test.</Text>
      <Line label="Hardware" value={hardware === null ? "—" : hardware ? "yes" : "no"} testID="bio-hardware" />
      <Line label="Enrolled" value={enrolled === null ? "—" : enrolled ? "yes" : "no"} testID="bio-enrolled" />
      <Button testID="bio-authenticate" label="Unlock with biometrics" disabled={!native} onPress={() => void auth()} />
      {result ? <Text testID="bio-result" style={result === "Authenticated" ? text.success : text.error}>{result}</Text> : null}
    </Card>
  );
}

function AppLifecycle() {
  const [log, setLog] = useState<string[]>([]);
  const [returns, setReturns] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      setLog((l) => [`${new Date().toLocaleTimeString()} · ${s}`, ...l].slice(0, 6));
      if (s === "active") setReturns((n) => n + 1);
    });
    return () => sub.remove();
  }, []);
  return (
    <Card title="Background and resume">
      <Text style={text.muted}>Send the app to the background and bring it back (Appium: background_app / activate_app).</Text>
      <Text testID="resume-count" style={text.strong}>Returned to the app {returns} time(s)</Text>
      {log.map((l, i) => <Text key={i} testID={`app-state-${i}`} style={text.muted}>{l}</Text>)}
    </Card>
  );
}

function ClipboardCard() {
  const [pasted, setPasted] = useState("");
  const [copied, setCopied] = useState(false);
  return (
    <Card title="Clipboard">
      <Button testID="copy-coupon" label="Copy coupon SAVE10" variant="outline" onPress={async () => { await Clipboard.setStringAsync("SAVE10"); setCopied(true); }} />
      {copied ? <Text testID="copy-done" style={text.success}>Copied</Text> : null}
      <Field testID="paste-target" label="Paste here" value={pasted} onChangeText={setPasted} autoCapitalize="none" />
      <Button testID="paste-clipboard" label="Paste from clipboard" variant="outline" onPress={async () => setPasted(await Clipboard.getStringAsync())} />
      <Text style={text.muted}>Your test can also set the clipboard (Appium setClipboardText) and paste it here.</Text>
    </Card>
  );
}

function ShareCard() {
  const [result, setResult] = useState<string | null>(null);
  return (
    <Card title="Share sheet">
      <Button testID="share" label="Share a result" variant="outline" onPress={async () => {
        try {
          const r = await Share.share({ message: "I passed the PracticeQA mobile challenge!" });
          setResult(r.action === Share.sharedAction ? "Shared" : "Share sheet dismissed");
        } catch (e) {
          setResult(`Couldn't share: ${(e as Error).message}`);
        }
      }} />
      {result ? <Text testID="share-result" style={text.body}>{result}</Text> : null}
    </Card>
  );
}
