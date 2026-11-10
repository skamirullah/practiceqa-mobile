import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { Line } from "@/components/kit";
import { Button, Card, Field, Screen, text } from "@/components/ui";
import { airportLabel, fareTotal, flights, inr, newPnr } from "@/lib/apps/flights";

export default function FlightPayment() {
  const router = useRouter();
  const { search, flight, fare, pax, seats, contact } = flights.useStore();
  const [card, setCard] = useState("");
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  if (!search || !flight) return <Text style={text.body}>Choose a flight first.</Text>;
  const totals = fareTotal(search, flight, fare, seats);

  async function pay() {
    const e: Record<string, string> = {};
    if (!/^\d{16}$/.test(card.replace(/\s/g, ""))) e.card = "Card number must be 16 digits";
    if (!name.trim()) e.name = "Name on card is required";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) e.expiry = "Use MM/YY";
    if (!/^\d{3}$/.test(cvv)) e.cvv = "CVV must be 3 digits";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1500));
    setBusy(false);
    const pnr = newPnr();
    flights.set((s) => ({ bookings: [{ pnr, search: search!, flight: flight!, fare, pax, seats, total: totals.total, email: contact.email }, ...s.bookings] }));
    router.replace({ pathname: "/flights/ticket", params: { pnr } });
  }

  return (
    <Screen testID="flight-payment-screen">
      <Stack.Screen options={{ title: "Payment" }} />
      <Card title="Your trip">
        <Text style={text.body}>{flight.number} · {airportLabel(flight.from)} → {airportLabel(flight.to)}</Text>
        <Text style={text.muted}>{flight.date} · {flight.dep} → {flight.arr} · {fare === "flex" ? "Flex" : "Basic"} fare</Text>
        <Line label="Total" value={inr(totals.total)} testID="payment-total" strong />
      </Card>
      <Card title="Card">
        <Field testID="pay-card-number" label="Card number" value={card} onChangeText={setCard} error={errors.card} keyboardType="number-pad" maxLength={19} />
        <Field testID="pay-card-name" label="Name on card" value={name} onChangeText={setName} error={errors.name} autoCapitalize="words" />
        <Field testID="pay-card-expiry" label="Expiry (MM/YY)" value={expiry} onChangeText={setExpiry} error={errors.expiry} maxLength={5} />
        <Field testID="pay-card-cvv" label="CVV" value={cvv} onChangeText={setCvv} error={errors.cvv} keyboardType="number-pad" secureTextEntry maxLength={3} />
      </Card>
      <Button testID="pay-now" label={busy ? "Processing…" : `Pay ${inr(totals.total)}`} busy={busy} onPress={() => void pay()} />
    </Screen>
  );
}
