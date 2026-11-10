import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Line, Message } from "@/components/kit";
import { Button, Card, Row, Screen, text } from "@/components/ui";
import { EXIT_ROWS, SEAT_COLS, SEAT_ROWS, fareTotal, flights, inr, seatPrice, seatTaken } from "@/lib/apps/flights";
import { colors, space } from "@/theme";

/**
 * A seat map: 20 rows × 6 seats, about 30% already taken. Seat IDs are like "seat-14C"; a taken
 * seat is disabled. Each traveller with a seat (adults and children, not infants) picks one, in turn.
 */
export default function Seats() {
  const router = useRouter();
  const { search, flight, fare, pax, seats } = flights.useStore();
  const [error, setError] = useState<string | null>(null);
  if (!search || !flight) return <Text style={text.body}>Choose a flight first.</Text>;

  const seated = pax.map((p, i) => ({ p, i })).filter(({ p }) => p.type !== "infant");
  const current = seated.find(({ i }) => !seats[i])?.i ?? null;
  const totals = fareTotal(search, flight, fare, seats);

  function tap(seat: string) {
    setError(null);
    const owner = Object.entries(seats).find(([, s]) => s === seat)?.[0];
    if (owner !== undefined) {
      // Tapping your own seat again frees it.
      const next = { ...seats };
      delete next[Number(owner)];
      return flights.set({ seats: next });
    }
    if (current === null) return setError("Everyone has a seat. Tap a chosen seat to free it first.");
    flights.set({ seats: { ...seats, [current]: seat } });
  }

  return (
    <Screen testID="seats-screen">
      <Stack.Screen options={{ title: "Choose seats" }} />
      <Card>
        {seated.map(({ p, i }) => (
          <Text key={i} testID={`seat-for-${i}`} style={current === i ? text.strong : text.body}>
            {current === i ? "→ " : ""}{p.title} {p.first || "Traveller"} {p.last}: {seats[i] ?? "no seat yet"}
          </Text>
        ))}
        <Text style={text.muted}>Window (A, F) {inr(250)} · Exit rows {EXIT_ROWS.join(" & ")} {inr(500)} · Others {inr(150)}</Text>
      </Card>

      <ScrollView testID="seat-map" horizontal contentContainerStyle={{ paddingVertical: space(2) }}>
        <View style={{ gap: 6 }}>
          <Row gap={1.5}>
            <Text style={styles.rowNo} />
            {SEAT_COLS.map((c, k) => <Text key={c} style={[styles.colHead, k === 3 && { marginLeft: 16 }]}>{c}</Text>)}
          </Row>
          {Array.from({ length: SEAT_ROWS }, (_, r) => r + 1).map((row) => (
            <Row key={row} gap={1.5}>
              <Text style={[styles.rowNo, EXIT_ROWS.includes(row) && { color: colors.accent }]}>{row}</Text>
              {SEAT_COLS.map((c, k) => {
                const seat = `${row}${c}`;
                const taken = seatTaken(flight.id, seat);
                const mine = Object.values(seats).includes(seat);
                return (
                  <Pressable key={seat} testID={`seat-${seat}`} accessibilityRole="button"
                    accessibilityLabel={`Seat ${seat}, ${taken ? "taken" : mine ? "selected" : `${inr(seatPrice(seat))}`}`}
                    accessibilityState={{ disabled: taken, selected: mine }} disabled={taken} onPress={() => tap(seat)}
                    style={[styles.seat, k === 3 && { marginLeft: 16 }, EXIT_ROWS.includes(row) && { borderColor: colors.accent }, taken && styles.taken, mine && styles.mine]}>
                    <Text style={{ color: mine ? "#fff" : taken ? colors.muted : colors.body, fontSize: 11, fontWeight: "700" }}>{taken ? "✕" : c}</Text>
                  </Pressable>
                );
              })}
            </Row>
          ))}
        </View>
      </ScrollView>

      {error ? <Message ok={false} testID="seat-error">{error}</Message> : null}
      <Card title="Price">
        <Line label="Fares" value={inr(totals.fares)} testID="price-fares" />
        <Line label="Seats" value={inr(totals.seatFees)} testID="price-seats" />
        <Line label="Taxes (12%)" value={inr(totals.taxes)} testID="price-taxes" />
        <Line label="Total" value={inr(totals.total)} testID="price-total" strong />
      </Card>
      <Button testID="continue-to-payment" label={current === null ? "Continue to payment" : "Skip seats and continue"} onPress={() => router.push("/flights/payment")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowNo: { width: 22, color: colors.muted, fontSize: 12, textAlign: "right" },
  colHead: { width: 34, textAlign: "center", color: colors.muted, fontSize: 12, fontWeight: "700" },
  seat: { width: 34, height: 34, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  taken: { backgroundColor: colors.background, opacity: 0.5 },
  mine: { backgroundColor: colors.brand, borderColor: colors.brand },
});
