import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Intro, Screen, text } from "@/components/ui";
import { colors, radius, space } from "@/theme";

const rand = () => Math.random().toString(36).slice(2, 8);
const PEOPLE = ["Alice", "Bob", "Carol"];

/**
 * The one screen where locating elements is the exercise. Like the website's dynamic-id pages,
 * the changing IDs here are on purpose: don't "fix" them.
 */
export default function Traps() {
  const [saveId, setSaveId] = useState(rand);
  const [saved, setSaved] = useState(0);
  const [removed, setRemoved] = useState<string[]>([]);
  const [textHit, setTextHit] = useState(false);
  const [overlay, setOverlay] = useState(true);
  const [behind, setBehind] = useState(false);
  const [sideways, setSideways] = useState(false);
  const [treasure, setTreasure] = useState(false);

  return (
    <Screen testID="traps-screen">
      <Intro>Each card hides its element in a different way. Write a locator that keeps working.</Intro>

      <Card title="1. An ID that changes">
        <Text style={text.muted}>Its testID changes on every tap and every visit. Its accessibility label, &quot;Save draft&quot;, does not.</Text>
        <Button testID={`save-${saveId}`} label="Save draft" onPress={() => { setSaved((n) => n + 1); setSaveId(rand()); }} />
        <Text style={text.body}>Saved {saved} time(s) · current ID: save-{saveId}</Text>
      </Card>

      <Card title="2. No ID at all">
        <Text style={text.muted}>Find it by its text.</Text>
        <Pressable onPress={() => setTextHit(true)} style={styles.plain}>
          <Text style={text.strong}>Find me by my text</Text>
        </Pressable>
        <Text style={textHit ? text.success : text.muted}>{textHit ? "Found by text" : "Not found yet"}</Text>
      </Card>

      <Card title="3. The same text three times">
        <Text style={text.muted}>Every row has a &quot;Remove&quot; button. Remove Bob&apos;s only, by finding his row first.</Text>
        {PEOPLE.filter((p) => !removed.includes(p)).map((p) => (
          <View key={p} testID={`person-${p.toLowerCase()}`} collapsable={false} style={styles.person}>
            <Text style={[text.strong, { flex: 1 }]}>{p}</Text>
            <Pressable accessibilityRole="button" onPress={() => setRemoved((r) => [...r, p])} style={styles.small}>
              <Text style={{ color: colors.brandLight, fontWeight: "700" }}>Remove</Text>
            </Pressable>
          </View>
        ))}
        <Text testID="people-left" style={text.body}>Left: {PEOPLE.filter((p) => !removed.includes(p)).join(", ") || "nobody"}</Text>
      </Card>

      <Card title="4. Covered by an overlay">
        <Text style={text.muted}>A tap on the button lands on the overlay until you close it.</Text>
        <View>
          <Button testID="covered-button" label="Covered button" onPress={() => setBehind(true)} />
          {overlay ? (
            <Pressable testID="overlay" accessibilityLabel="Promotional overlay" onPress={() => {}} style={styles.overlay}>
              <Text style={text.strong}>Limited offer!</Text>
              <Pressable testID="overlay-close" accessibilityRole="button" accessibilityLabel="Close overlay" onPress={() => setOverlay(false)} hitSlop={8}>
                <Text style={{ color: colors.foreground, fontSize: 18 }}>✕</Text>
              </Pressable>
            </Pressable>
          ) : null}
        </View>
        <Text testID="covered-result" style={behind ? text.success : text.muted}>{behind ? "Reached the covered button" : "Not reached yet"}</Text>
      </Card>

      <Card title="5. Off screen, to the side">
        <Text style={text.muted}>Scroll this row sideways to reach the last chip.</Text>
        <ScrollView testID="side-scroller" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2) }}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) =>
            n === 12 ? (
              <Pressable key={n} testID="side-target" accessibilityRole="button" accessibilityLabel="Last chip" onPress={() => setSideways(true)} style={[styles.chip, { backgroundColor: colors.brand }]}>
                <Text style={{ color: "#fff", fontWeight: "800" }}>Last chip</Text>
              </Pressable>
            ) : (
              <View key={n} style={styles.chip}><Text style={text.body}>Chip {n}</Text></View>
            ),
          )}
        </ScrollView>
        <Text testID="side-result" style={sideways ? text.success : text.muted}>{sideways ? "Reached the last chip" : "Not reached yet"}</Text>
      </Card>

      <Card title="6. Far below">
        <Text style={text.muted}>Scroll down until you find the treasure.</Text>
      </Card>
      {Array.from({ length: 30 }, (_, i) => (
        <Text key={i} style={[text.muted, { paddingVertical: space(2) }]}>Filler line {i + 1}</Text>
      ))}
      <Button testID="treasure" label="Hidden treasure" onPress={() => setTreasure(true)} />
      <Text testID="treasure-result" style={treasure ? text.success : text.muted}>{treasure ? "Treasure found!" : "Keep scrolling"}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plain: { padding: space(4), borderRadius: radius.md, backgroundColor: colors.surface, alignItems: "center" },
  person: { flexDirection: "row", alignItems: "center", paddingVertical: space(2), borderBottomWidth: 1, borderBottomColor: colors.border },
  small: { paddingHorizontal: space(3), paddingVertical: space(2), borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#be185de6", borderRadius: radius.pill, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space(5) },
  chip: { paddingVertical: space(3), paddingHorizontal: space(4), borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
});
