import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Intro, Screen, text } from "@/components/ui";
import { apps, screens } from "@/lib/screens";
import { resetAppData } from "@/lib/storage";
import { colors, radius, space } from "@/theme";

export default function Home() {
  const router = useRouter();
  const [reset, setReset] = useState(false);

  return (
    <Screen testID="home-screen">
      <View style={{ gap: space(2) }}>
        <Text style={styles.eyebrow}>PracticeQAAutomation</Text>
        <Text accessibilityRole="header" testID="home-title" style={styles.title}>Practise mobile automation</Text>
        <Intro>
          Every screen is built to be automated with Appium, Maestro, Espresso or XCUITest. Elements have stable IDs
          (resource-id on Android, accessibility id on iOS), except on Locator traps, where finding them is the exercise.
        </Intro>
      </View>

      <Pressable onPress={() => router.push("/academy")} testID="open-academy" accessibilityRole="button" accessibilityLabel="Open the Academy" style={({ pressed }) => [styles.academy, pressed && { opacity: 0.9 }]}>
        <Text style={{ fontSize: 30 }} accessibilityElementsHidden importantForAccessibility="no">🎓</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[text.strong, { color: "#fff" }]}>Academy</Text>
          <Text style={{ color: "#ffffffcc", fontSize: 13, lineHeight: 19 }}>Selenium, Playwright and Cypress lessons with challenges, plus 500+ interview questions. Works offline.</Text>
        </View>
        <Text style={{ color: "#fff", fontSize: 20 }}>›</Text>
      </Pressable>

      <Text accessibilityRole="header" style={styles.section}>Practice apps</Text>
      <View style={{ gap: space(3) }}>
        {apps.map((a) => (
          <Pressable key={a.id} onPress={() => router.push(a.href)} testID={`open-app-${a.id}`} accessibilityRole="button" accessibilityLabel={`Open ${a.title}`} style={({ pressed }) => [styles.tile, pressed && { borderColor: colors.brand }]}>
            <Text style={styles.emoji} accessibilityElementsHidden importantForAccessibility="no">{a.emoji}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={text.strong}>{a.title}</Text>
              <Text style={text.muted}>{a.what}</Text>
            </View>
            <Text style={{ color: colors.muted, fontSize: 20 }}>›</Text>
          </Pressable>
        ))}
      </View>

      <Text accessibilityRole="header" style={styles.section}>Practice screens</Text>
      <View style={{ gap: space(3) }}>
        {screens.map((s) => (
          <Pressable key={s.id} onPress={() => router.push(`/${s.id}`)} testID={`open-${s.id}`} accessibilityRole="button" accessibilityLabel={`Open ${s.title}`} style={({ pressed }) => [styles.tile, pressed && { borderColor: colors.brand }]}>
            <Text style={styles.emoji} accessibilityElementsHidden importantForAccessibility="no">{s.emoji}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={text.strong}>{s.title}</Text>
              <Text style={text.muted}>{s.what}</Text>
            </View>
            <Text style={{ color: colors.muted, fontSize: 20 }}>›</Text>
          </Pressable>
        ))}
      </View>

      <Card title="Start from a clean state">
        <Text style={text.muted}>Clears everything the app saved (the remembered login, deleted list rows, and every app&apos;s cart, orders, balances and bookings). From a test, open the deep link practiceqa://reset instead.</Text>
        <Button testID="reset-app-data" label="Reset app data" variant="outline" onPress={async () => { await resetAppData(); setReset(true); }} />
        {reset ? <Text testID="reset-done" style={text.success}>App data cleared.</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.brandLight, fontSize: 12, fontWeight: "800", letterSpacing: 2, textTransform: "uppercase" },
  title: { color: colors.foreground, fontSize: 28, fontWeight: "800" },
  tile: { flexDirection: "row", alignItems: "center", gap: space(3), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space(4) },
  emoji: { fontSize: 26 },
  academy: { flexDirection: "row", alignItems: "center", gap: space(3), backgroundColor: "#6d28d9", borderRadius: radius.lg, padding: space(4) },
  section: { color: colors.foreground, fontSize: 18, fontWeight: "800", marginTop: space(2) },
});
