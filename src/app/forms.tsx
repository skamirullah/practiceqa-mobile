import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import Slider from "@react-native-community/slider";
import { useState } from "react";
import { FlatList, Modal, Platform, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Button, Card, Field, Intro, Row, Screen, text } from "@/components/ui";
import { colors, radius, space } from "@/theme";

const COUNTRIES = ["India", "United States", "United Kingdom", "Germany", "Canada", "Australia", "Singapore", "United Arab Emirates", "Japan", "Brazil"];
const ROLES = [
  { id: "manual", label: "Manual tester" },
  { id: "automation", label: "Automation engineer" },
  { id: "sdet", label: "SDET" },
] as const;

const fmt = (d: Date) => d.toISOString().slice(0, 10);

export default function Forms() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [years, setYears] = useState(2);
  const [newsletter, setNewsletter] = useState(false);
  const [terms, setTerms] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [showDate, setShowDate] = useState(Platform.OS === "ios");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function onDate(e: DateTimePickerEvent, d?: Date) {
    if (Platform.OS === "android") setShowDate(false);
    if (e.type === "set" && d) setDate(d);
  }

  function submit() {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (phone && !/^\d{10}$/.test(phone)) next.phone = "Phone must be 10 digits.";
    if (!role) next.role = "Choose a role.";
    if (!country) next.country = "Choose a country.";
    if (!terms) next.terms = "Accept the terms to continue.";
    setErrors(next);
    setSubmitted(Object.keys(next).length === 0);
  }

  return (
    <Screen testID="forms-screen">
      <Intro>Fill in the form and submit. Errors appear under each field; a summary appears when everything is valid.</Intro>
      <Card title="About you">
        <Field testID="form-name" label="Full name *" value={name} onChangeText={setName} error={errors.name} autoCapitalize="words" />
        <Field testID="form-email" label="Email *" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <Field testID="form-phone" label="Phone (10 digits)" value={phone} onChangeText={setPhone} error={errors.phone} keyboardType="number-pad" maxLength={10} />
        <Field testID="form-bio" label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={4} maxLength={200} style={{ minHeight: 96, textAlignVertical: "top" }} />
        <Text testID="form-bio-count" style={text.muted}>{bio.length}/200</Text>
      </Card>

      <Card title="Role *">
        <View accessibilityRole="radiogroup" accessibilityLabel="Role" style={{ gap: space(2) }}>
          {ROLES.map((r) => {
            const on = role === r.id;
            return (
              <Pressable key={r.id} testID={`form-role-${r.id}`} accessibilityRole="radio" accessibilityLabel={r.label} accessibilityState={{ checked: on }} onPress={() => setRole(r.id)} style={styles.choice}>
                <View style={[styles.radio, on && { borderColor: colors.brand }]}>{on ? <View style={styles.radioDot} /> : null}</View>
                <Text style={text.body}>{r.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {errors.role ? <Text testID="form-role-error" style={text.error}>{errors.role}</Text> : null}
      </Card>

      <Card title="Details">
        <Text style={styles.label}>Country *</Text>
        <Pressable testID="form-country" accessibilityRole="button" accessibilityLabel={`Country: ${country ?? "not chosen"}`} onPress={() => setPicking(true)} style={styles.select}>
          <Text testID="form-country-value" style={{ color: country ? colors.foreground : colors.muted, fontSize: 15 }}>{country ?? "Choose a country"}</Text>
          <Text style={{ color: colors.muted }}>▾</Text>
        </Pressable>
        {errors.country ? <Text testID="form-country-error" style={text.error}>{errors.country}</Text> : null}

        <Row gap={1}>
          <Text style={styles.label}>Years of experience:</Text>
          <Text testID="form-years-value" style={styles.label}>{years}</Text>
        </Row>
        <Slider testID="form-years" accessibilityLabel="Years of experience" minimumValue={0} maximumValue={15} step={1} value={years} onValueChange={setYears}
          minimumTrackTintColor={colors.brand} maximumTrackTintColor={colors.border} thumbTintColor={colors.brandLight} />

        <Text style={styles.label}>Available from</Text>
        {Platform.OS === "web" ? (
          <Field testID="form-date" label="Date (YYYY-MM-DD)" value={date ? fmt(date) : ""} onChangeText={(v) => setDate(/^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v) : null)} />
        ) : (
          <>
            {Platform.OS === "android" ? (
              <Button testID="form-date-open" label={date ? `Change date (${fmt(date)})` : "Pick a date"} variant="outline" onPress={() => setShowDate(true)} />
            ) : null}
            {showDate ? <DateTimePicker testID="form-date" value={date ?? new Date()} mode="date" onChange={onDate} themeVariant="dark" /> : null}
          </>
        )}
        <Text testID="form-date-value" style={text.muted}>{date ? fmt(date) : "No date chosen"}</Text>

        <Row>
          <Switch testID="form-newsletter" accessibilityLabel="Send me the newsletter" value={newsletter} onValueChange={setNewsletter} trackColor={{ true: colors.brand, false: colors.border }} thumbColor="#ffffff" />
          <Text style={text.body}>Send me the newsletter</Text>
        </Row>
        <Pressable testID="form-terms" accessibilityRole="checkbox" accessibilityLabel="I accept the terms" accessibilityState={{ checked: terms }} onPress={() => setTerms((t) => !t)} style={styles.choice}>
          <View style={[styles.box, terms && { backgroundColor: colors.brand, borderColor: colors.brand }]}>{terms ? <Text style={{ color: "#fff", fontWeight: "900" }}>✓</Text> : null}</View>
          <Text style={text.body}>I accept the terms *</Text>
        </Pressable>
        {errors.terms ? <Text testID="form-terms-error" style={text.error}>{errors.terms}</Text> : null}
      </Card>

      <Button testID="form-submit" label="Submit" onPress={submit} />

      {submitted ? (
        <Card title="Submitted" testID="form-summary">
          <Text testID="summary-name" style={text.body}>Name: {name}</Text>
          <Text testID="summary-email" style={text.body}>Email: {email}</Text>
          <Text testID="summary-role" style={text.body}>Role: {ROLES.find((r) => r.id === role)?.label}</Text>
          <Text testID="summary-country" style={text.body}>Country: {country}</Text>
          <Text testID="summary-years" style={text.body}>Experience: {years} year(s)</Text>
          <Text testID="summary-date" style={text.body}>Available from: {date ? fmt(date) : "—"}</Text>
          <Text testID="summary-newsletter" style={text.body}>Newsletter: {newsletter ? "yes" : "no"}</Text>
        </Card>
      ) : null}

      <Modal visible={picking} transparent animationType="slide" onRequestClose={() => setPicking(false)}>
        <Pressable testID="country-backdrop" style={styles.backdrop} onPress={() => setPicking(false)} accessibilityLabel="Close country list" />
        <View testID="country-sheet" style={styles.sheet}>
          <Text accessibilityRole="header" style={text.strong}>Choose a country</Text>
          <FlatList
            data={COUNTRIES}
            keyExtractor={(c) => c}
            renderItem={({ item }) => (
              <Pressable testID={`country-option-${item.toLowerCase().replace(/\s+/g, "-")}`} accessibilityRole="button" accessibilityLabel={item} onPress={() => { setCountry(item); setPicking(false); }} style={styles.option}>
                <Text style={[text.body, item === country && { color: colors.brandLight, fontWeight: "700" }]}>{item}</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.body, fontSize: 13, fontWeight: "700" },
  choice: { flexDirection: "row", alignItems: "center", gap: space(3), minHeight: 44 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  select: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space(3), minHeight: 44 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  sheet: { maxHeight: "60%", backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space(4), gap: space(2) },
  option: { paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.border },
});
