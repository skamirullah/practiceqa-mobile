import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { Chip, Message } from "@/components/kit";
import { Button, Card, Field, Row, Screen, text } from "@/components/ui";
import { flights, isEmail, isPhone, type Pax } from "@/lib/apps/flights";

const TITLES: Record<Pax["type"], string[]> = { adult: ["Mr", "Ms", "Mrs"], child: ["Master", "Miss"], infant: ["Master", "Miss"] };

export default function Travellers() {
  const router = useRouter();
  const { pax, contact } = flights.useStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (i: number, patch: Partial<Pax>) => flights.set((s) => ({ pax: s.pax.map((p, j) => (j === i ? { ...p, ...patch } : p)) }));

  function next() {
    const e: Record<string, string> = {};
    pax.forEach((p, i) => {
      if (!/^[A-Za-z][A-Za-z '-]{1,}$/.test(p.first.trim())) e[`pax-${i}-first`] = "Enter a first name (letters only)";
      if (!/^[A-Za-z][A-Za-z '-]{0,}$/.test(p.last.trim())) e[`pax-${i}-last`] = "Enter a last name (letters only)";
    });
    if (!isEmail(contact.email)) e["contact-email"] = "Enter a valid email";
    if (!isPhone(contact.phone)) e["contact-phone"] = "Phone must be 10 digits";
    setErrors(e);
    if (Object.keys(e).length === 0) router.push("/flights/seats");
  }

  const counts = { adult: 0, child: 0, infant: 0 };
  return (
    <Screen testID="travellers-screen">
      <Stack.Screen options={{ title: "Traveller details" }} />
      <Text style={text.muted}>Names must match the government ID.</Text>
      {pax.map((p, i) => {
        counts[p.type] += 1;
        const label = `${{ adult: "Adult", child: "Child", infant: "Infant" }[p.type]} ${counts[p.type]}`;
        return (
          <Card key={i} title={label} testID={`pax-${i}`}>
            <Row gap={2}>{TITLES[p.type].map((t) => <Chip key={t} testID={`pax-${i}-title-${t.toLowerCase()}`} label={t} on={p.title === t} onPress={() => update(i, { title: t })} />)}</Row>
            <Field testID={`pax-${i}-first`} label="First name" value={p.first} onChangeText={(v) => update(i, { first: v })} error={errors[`pax-${i}-first`]} autoCapitalize="words" />
            <Field testID={`pax-${i}-last`} label="Last name" value={p.last} onChangeText={(v) => update(i, { last: v })} error={errors[`pax-${i}-last`]} autoCapitalize="words" />
          </Card>
        );
      })}
      <Card title="Contact">
        <Field testID="contact-email" label="Email" value={contact.email} onChangeText={(v) => flights.set((s) => ({ contact: { ...s.contact, email: v } }))} error={errors["contact-email"]} keyboardType="email-address" autoCapitalize="none" />
        <Field testID="contact-phone" label="Mobile number" value={contact.phone} onChangeText={(v) => flights.set((s) => ({ contact: { ...s.contact, phone: v } }))} error={errors["contact-phone"]} keyboardType="phone-pad" maxLength={10} />
      </Card>
      {Object.keys(errors).length ? <Message ok={false} testID="travellers-error">Check the highlighted fields.</Message> : null}
      <Button testID="continue-to-seats" label="Continue to seats" onPress={next} />
    </Screen>
  );
}
