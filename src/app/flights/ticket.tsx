import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { Line } from "@/components/kit";
import { Button, Card, Screen, text } from "@/components/ui";
import { airportLabel, flights, inr } from "@/lib/apps/flights";

export default function Ticket() {
  const router = useRouter();
  const { pnr } = useLocalSearchParams<{ pnr: string }>();
  const b = flights.useStore().bookings.find((x) => x.pnr === pnr);
  if (!b) return <Screen testID="ticket-screen"><Text style={text.body}>Booking not found.</Text></Screen>;
  return (
    <Screen testID="ticket-screen">
      <Stack.Screen options={{ title: "Booking confirmed", headerBackVisible: false }} />
      <Card title="You're booked!">
        <Line label="PNR" value={b.pnr} testID="pnr" strong />
        <Text style={text.body}>{b.flight.number} · {airportLabel(b.flight.from)} → {airportLabel(b.flight.to)}</Text>
        <Text style={text.muted}>{b.flight.date} · {b.flight.dep} → {b.flight.arr}</Text>
        {b.pax.map((p, i) => (
          <Text key={i} testID={`ticket-pax-${i}`} style={text.body}>{p.title} {p.first} {p.last}{b.seats[i] ? ` · seat ${b.seats[i]}` : p.type === "infant" ? " · on lap" : " · seat at check-in"}</Text>
        ))}
        <Line label="Paid" value={inr(b.total)} testID="ticket-total" />
        <Text style={text.muted}>E-ticket sent to {b.email}</Text>
      </Card>
      <Button testID="new-search" label="Book another flight" variant="outline" onPress={() => router.dismissTo("/flights")} />
    </Screen>
  );
}
