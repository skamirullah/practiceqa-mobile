import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { text } from "@/components/ui";
import { colors, radius, space } from "@/theme";

/** Smaller pieces the practice apps share. Each takes a testID so tests can reach it. */

export function Chip({ label, on, onPress, testID }: { label: string; on: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress}
      style={[styles.chip, on && { backgroundColor: colors.brandSoft, borderColor: colors.brand }]}>
      <Text style={{ color: on ? colors.brandLight : colors.body, fontWeight: "700", fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

/** − 2 + : the value has its own testID (`<id>-value`), the buttons `<id>-minus` and `<id>-plus`. */
export function Stepper({ value, min = 0, max = 99, onChange, testID, label }: { value: number; min?: number; max?: number; onChange: (n: number) => void; testID: string; label: string }) {
  return (
    <View style={styles.stepper} accessibilityLabel={`${label}: ${value}`}>
      <Pressable testID={`${testID}-minus`} accessibilityRole="button" accessibilityLabel={`Fewer ${label}`} disabled={value <= min} onPress={() => onChange(value - 1)} style={[styles.step, value <= min && { opacity: 0.35 }]} hitSlop={6}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text testID={`${testID}-value`} style={[text.strong, { minWidth: 24, textAlign: "center" }]}>{value}</Text>
      <Pressable testID={`${testID}-plus`} accessibilityRole="button" accessibilityLabel={`More ${label}`} disabled={value >= max} onPress={() => onChange(value + 1)} style={[styles.step, value >= max && { opacity: 0.35 }]} hitSlop={6}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

/** A radio (one of many) or checkbox (on/off) row. */
export function Choice({ label, sub, on, onPress, testID, kind = "radio", disabled }: { label: string; sub?: string; on: boolean; onPress: () => void; testID: string; kind?: "radio" | "checkbox"; disabled?: boolean }) {
  return (
    <Pressable testID={testID} accessibilityRole={kind} accessibilityLabel={label} accessibilityState={{ checked: on, disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={[styles.choice, on && { borderColor: colors.brand }, disabled && { opacity: 0.45 }]}>
      <View style={[kind === "radio" ? styles.radio : styles.box, on && { borderColor: colors.brand, backgroundColor: kind === "checkbox" ? colors.brand : "transparent" }]}>
        {on ? (kind === "radio" ? <View style={styles.dot} /> : <Text style={{ color: "#fff", fontWeight: "900", fontSize: 12 }}>✓</Text>) : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={text.body}>{label}</Text>
        {sub ? <Text style={text.muted}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}

export function Sheet({ visible, onClose, title, testID, children }: { visible: boolean; onClose: () => void; title: string; testID: string; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable testID={`${testID}-backdrop`} accessibilityLabel="Close" style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.55)" }} onPress={onClose} />
      <View testID={testID} style={styles.sheet} accessibilityViewIsModal>
        <Text accessibilityRole="header" style={[text.strong, { fontSize: 18 }]}>{title}</Text>
        {children}
      </View>
    </Modal>
  );
}

/** A label and an amount, as in a bill. */
export function Line({ label, value, testID, strong, tone }: { label: string; value: string; testID: string; strong?: boolean; tone?: "success" }) {
  const style = strong ? [text.strong, { fontSize: 17 }] : tone === "success" ? text.success : text.body;
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={style}>{label}</Text>
      <Text testID={testID} style={style}>{value}</Text>
    </View>
  );
}

export function Message({ ok, children, testID }: { ok: boolean; children: React.ReactNode; testID: string }) {
  return <Text testID={testID} accessibilityRole={ok ? undefined : "alert"} style={ok ? text.success : text.error}>{children}</Text>;
}

const styles = StyleSheet.create({
  chip: { paddingVertical: space(2), paddingHorizontal: space(3.5), borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  stepper: { flexDirection: "row", alignItems: "center", gap: space(2) },
  step: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface },
  stepText: { color: colors.foreground, fontSize: 18, fontWeight: "800" },
  choice: { flexDirection: "row", alignItems: "center", gap: space(3), padding: space(3), borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, minHeight: 48 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand },
  sheet: { maxHeight: "75%", backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space(5), paddingBottom: space(10), gap: space(3) },
});
