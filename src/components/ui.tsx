import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type PressableProps, type ScrollViewProps, type TextInputProps } from "react-native";
import { colors, radius, space } from "@/theme";

/**
 * Building blocks for the practice screens. Every interactive piece takes a testID, which becomes
 * resource-id on Android and accessibilityIdentifier on iOS: what Appium, Espresso, XCUITest and
 * Maestro find elements by.
 */

export function Screen({ children, testID, ...rest }: ScrollViewProps & { testID: string }) {
  return (
    <ScrollView
      testID={testID}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={styles.screen}
      contentContainerStyle={styles.content}
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

export function Intro({ children }: { children: React.ReactNode }) {
  return <Text style={styles.intro}>{children}</Text>;
}

export function Card({ children, title, testID }: { children: React.ReactNode; title?: string; testID?: string }) {
  return (
    // collapsable={false}: Android would otherwise flatten this view, and its children would no longer be inside it for a test.
    <View testID={testID} collapsable={false} style={styles.card}>
      {title ? <Text accessibilityRole="header" style={styles.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

type ButtonProps = Omit<PressableProps, "children"> & { label: string; testID: string; variant?: "primary" | "outline" | "danger"; busy?: boolean };

export function Button({ label, variant = "primary", busy, disabled, style, ...rest }: ButtonProps) {
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      style={(state) => [
        styles.button,
        variant === "outline" && styles.buttonOutline,
        variant === "danger" && styles.buttonDanger,
        state.pressed && { opacity: 0.8 },
        off && { opacity: 0.45 },
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      {busy ? <ActivityIndicator color={colors.foreground} /> : <Text style={[styles.buttonText, variant === "outline" && { color: colors.brandLight }]}>{label}</Text>}
    </Pressable>
  );
}

export function Field({ label, error, testID, ...rest }: TextInputProps & { label: string; error?: string | null; testID: string }) {
  return (
    <View style={{ gap: space(1.5) }}>
      <Text style={styles.label} nativeID={`${testID}-label`}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        aria-labelledby={`${testID}-label`}
        placeholderTextColor={colors.muted}
        style={[styles.input, error ? { borderColor: colors.danger } : null]}
        {...rest}
      />
      {error ? <Text testID={`${testID}-error`} style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function Row({ children, gap = 3 }: { children: React.ReactNode; gap?: number }) {
  return <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space(gap) }}>{children}</View>;
}

export const text = StyleSheet.create({
  body: { color: colors.body, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  strong: { color: colors.foreground, fontSize: 15, fontWeight: "700" },
  success: { color: colors.success, fontSize: 15, fontWeight: "600" },
  error: { color: colors.danger, fontSize: 14 },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space(4), gap: space(4), paddingBottom: space(12) },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: space(4), gap: space(3) },
  cardTitle: { color: colors.foreground, fontSize: 16, fontWeight: "800" },
  button: { backgroundColor: colors.brand, borderRadius: radius.pill, paddingVertical: space(3), paddingHorizontal: space(5), alignItems: "center", justifyContent: "center", minHeight: 44 },
  buttonOutline: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.border },
  buttonDanger: { backgroundColor: "#7f1d1d" },
  buttonText: { color: "#ffffff", fontWeight: "700", fontSize: 15 },
  label: { color: colors.body, fontSize: 13, fontWeight: "700" },
  input: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, color: colors.foreground, paddingHorizontal: space(3), paddingVertical: space(3), fontSize: 15, minHeight: 44 },
  error: { color: colors.danger, fontSize: 13 },
});
