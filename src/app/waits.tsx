import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Button, Card, Intro, Screen, text } from "@/components/ui";
import { colors, radius, space } from "@/theme";

/** Timers that are cleared when the screen closes, so nothing updates a screen that is gone. */
function useTimers() {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return (fn: () => void, ms: number) => { ids.current.push(setTimeout(fn, ms)); };
}

export default function Waits() {
  const later = useTimers();
  const [delayed, setDelayed] = useState<"idle" | "waiting" | "shown">("idle");
  const [loading, setLoading] = useState<"idle" | "loading" | "done">("idle");
  const [toast, setToast] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [status, setStatus] = useState("Pending");
  const [progress, setProgress] = useState(0);

  // The button on this card turns on by itself a few seconds after the screen opens.
  useEffect(() => { later(() => setEnabled(true), 4000); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function showDelayed() {
    setDelayed("waiting");
    later(() => setDelayed("shown"), 2000 + Math.floor(Math.random() * 3000)); // 2–5 s: a fixed sleep won't do
  }

  function loadData() {
    setLoading("loading");
    later(() => setLoading("done"), 3000);
  }

  function showToast() {
    setToast(true);
    later(() => setToast(false), 2500);
  }

  function runStatus() {
    setStatus("Processing…");
    later(() => setStatus("Almost there…"), 1500);
    later(() => setStatus("Complete"), 3500);
  }

  function runProgress() {
    setProgress(0);
    for (let i = 1; i <= 10; i++) later(() => setProgress(i * 10), i * 500);
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen testID="waits-screen">
        <Intro>Each result arrives after a delay. Use explicit waits for an element or text, never a fixed sleep.</Intro>

        <Card title="Element that appears later">
          <Button testID="show-delayed" label="Show element" onPress={showDelayed} disabled={delayed === "waiting"} />
          {delayed === "shown" ? <Text testID="delayed-element" style={text.success}>I appeared after a random 2–5 seconds</Text> : null}
        </Card>

        <Card title="Spinner, then content">
          <Button testID="load-data" label="Load data" onPress={loadData} disabled={loading === "loading"} />
          {loading === "loading" ? <ActivityIndicator testID="loading-spinner" color={colors.brand} accessibilityLabel="Loading" /> : null}
          {loading === "done" ? <Text testID="loaded-content" style={text.body}>12 test cases loaded.</Text> : null}
        </Card>

        <Card title="Button enabled after 4 seconds">
          <Button testID="enable-later" label={enabled ? "Click me" : "Please wait…"} disabled={!enabled} onPress={() => setClicked(true)} />
          {clicked ? <Text testID="enable-later-result" style={text.success}>Clicked once it was enabled</Text> : null}
        </Card>

        <Card title="Text that changes">
          <Button testID="start-process" label="Start process" onPress={runStatus} />
          <Text testID="process-status" style={text.strong}>{status}</Text>
        </Card>

        <Card title="Progress bar">
          <Button testID="start-progress" label="Start upload" onPress={runProgress} />
          <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: progress }} testID="progress-bar">
            <View style={[styles.fill, { width: `${progress}%` }]} />
          </View>
          <Text testID="progress-value" style={text.body}>{progress === 100 ? "Upload complete" : `${progress}%`}</Text>
        </Card>

        <Card title="Toast">
          <Button testID="show-toast" label="Save" onPress={showToast} />
          <Text style={text.muted}>A message shows for 2.5 seconds and goes away. Catch it while it is there.</Text>
        </Card>
      </Screen>
      {toast ? (
        <View testID="toast" accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.toast}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>Saved successfully</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 12, borderRadius: radius.pill, backgroundColor: colors.surface, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
  fill: { height: "100%", backgroundColor: colors.accent },
  toast: { position: "absolute", left: space(6), right: space(6), bottom: space(10), backgroundColor: "#166534", borderRadius: radius.md, padding: space(4), alignItems: "center" },
});
