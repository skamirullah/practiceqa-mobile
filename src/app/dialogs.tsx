import { useState } from "react";
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Field, Intro, Screen, text } from "@/components/ui";
import { colors, radius, space } from "@/theme";

export default function Dialogs() {
  const [result, setResult] = useState("Nothing yet");
  const [modal, setModal] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [nick, setNick] = useState("");

  const native = Platform.OS !== "web";

  return (
    <Screen testID="dialogs-screen">
      <Intro>
        Native alerts are drawn by the operating system, outside the app&apos;s own views: handle them with Appium&apos;s alert commands
        or by their buttons&apos; text. The modal and the bottom sheet are part of the app and have IDs.
      </Intro>
      <Card title="Result">
        <Text testID="dialog-result" style={text.strong}>{result}</Text>
      </Card>

      <Card title="Native alerts">
        {!native ? <Text style={text.muted}>Native alerts need the Android or iOS app.</Text> : null}
        <Button testID="alert-simple" label="Show alert" disabled={!native} onPress={() => Alert.alert("Heads up", "This is a native alert.", [{ text: "OK", onPress: () => setResult("Alert accepted") }])} />
        <Button testID="alert-confirm" label="Show confirm" disabled={!native} onPress={() =>
          Alert.alert("Delete test run?", "This can't be undone.", [
            { text: "Cancel", style: "cancel", onPress: () => setResult("Confirm cancelled") },
            { text: "Delete", style: "destructive", onPress: () => setResult("Confirm accepted") },
          ])} />
        <Button testID="alert-prompt" label={Platform.OS === "ios" ? "Show prompt" : "Show prompt (iOS only)"} disabled={Platform.OS !== "ios"} onPress={() =>
          Alert.prompt("Your name", "Type it and tap OK", [
            { text: "Cancel", style: "cancel", onPress: () => setResult("Prompt cancelled") },
            { text: "OK", onPress: (v?: string) => setResult(`Prompt: ${v ?? ""}`) },
          ])} />
      </Card>

      <Card title="In-app dialogs">
        <Button testID="open-modal" label="Open modal" variant="outline" onPress={() => setModal(true)} />
        <Button testID="open-sheet" label="Open bottom sheet" variant="outline" onPress={() => setSheet(true)} />
      </Card>

      <Modal visible={modal} transparent animationType="fade" onRequestClose={() => setModal(false)}>
        <View style={styles.center}>
          <View testID="modal" style={styles.dialog} accessibilityViewIsModal>
            <Text accessibilityRole="header" style={[text.strong, { fontSize: 18 }]}>Pick a nickname</Text>
            <Field testID="modal-input" label="Nickname" value={nick} onChangeText={setNick} autoCapitalize="none" />
            <Button testID="modal-save" label="Save" onPress={() => { setResult(`Modal saved: ${nick || "(empty)"}`); setModal(false); }} />
            <Button testID="modal-cancel" label="Cancel" variant="outline" onPress={() => { setResult("Modal cancelled"); setModal(false); }} />
          </View>
        </View>
      </Modal>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable testID="sheet-backdrop" accessibilityLabel="Close sheet" style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.55)" }} onPress={() => { setResult("Sheet dismissed"); setSheet(false); }} />
        <View testID="bottom-sheet" style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.grabber} />
          <Text accessibilityRole="header" style={[text.strong, { fontSize: 18 }]}>Share report</Text>
          {["Email", "Slack", "Copy link"].map((o) => (
            <Pressable key={o} testID={`sheet-option-${o.toLowerCase().replace(/\s+/g, "-")}`} accessibilityRole="button" accessibilityLabel={o} style={styles.option}
              onPress={() => { setResult(`Shared via ${o}`); setSheet(false); }}>
              <Text style={text.body}>{o}</Text>
            </Pressable>
          ))}
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: space(6) },
  dialog: { width: "100%", maxWidth: 420, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space(5), gap: space(3) },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space(5), paddingBottom: space(10), gap: space(2) },
  grabber: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: space(2) },
  option: { paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.border },
});
