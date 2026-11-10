import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Chip, Choice, Message, Sheet, Stepper } from "@/components/kit";
import { Button, Card, Row, Screen, text } from "@/components/ui";
import { airportLabel, airports, cabins, flights, nextDays, paxList, type Cabin } from "@/lib/apps/flights";
import { colors, radius, space } from "@/theme";

const days = nextDays();
const dayLabel = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

export default function FlightSearch() {
  const router = useRouter();
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [depart, setDepart] = useState<string | null>(null);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabin, setCabin] = useState<Cabin>("economy");
  const [picking, setPicking] = useState<"from" | "to" | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  function search() {
    const errs: string[] = [];
    if (!from) errs.push("Choose where you're flying from");
    if (!to) errs.push("Choose where you're flying to");
    if (from && from === to) errs.push("Departure and destination must differ");
    if (!depart) errs.push("Choose a departure date");
    if (infants > adults) errs.push("Each infant must travel with an adult");
    setErrors(errs);
    if (errs.length) return;
    const s = { from: from!, to: to!, depart: depart!, adults, children, infants, cabin };
    flights.set({ search: s, flight: null, fare: "basic", pax: paxList(s), seats: {} });
    router.push("/flights/results");
  }

  return (
    <Screen testID="flight-search-screen">
      <Stack.Screen options={{ title: "SkyWays" }} />
      <Card title="Where to?">
        <Pressable testID="from-field" accessibilityRole="button" accessibilityLabel={`From: ${from ? airportLabel(from) : "not chosen"}`} onPress={() => setPicking("from")} style={styles.select}>
          <Text style={text.muted}>From</Text>
          <Text testID="from-value" style={text.strong}>{from ? airportLabel(from) : "Choose airport"}</Text>
        </Pressable>
        <Pressable testID="swap-airports" accessibilityRole="button" accessibilityLabel="Swap from and to" onPress={() => { setFrom(to); setTo(from); }} style={styles.swap}>
          <Text style={{ color: colors.brandLight, fontWeight: "800" }}>⇅ Swap</Text>
        </Pressable>
        <Pressable testID="to-field" accessibilityRole="button" accessibilityLabel={`To: ${to ? airportLabel(to) : "not chosen"}`} onPress={() => setPicking("to")} style={styles.select}>
          <Text style={text.muted}>To</Text>
          <Text testID="to-value" style={text.strong}>{to ? airportLabel(to) : "Choose airport"}</Text>
        </Pressable>
      </Card>

      <Card title="Departure">
        <ScrollView testID="date-strip" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2) }}>
          {days.map((d) => <Chip key={d} testID={`date-${d}`} label={dayLabel(d)} on={depart === d} onPress={() => setDepart(d)} />)}
        </ScrollView>
        <Text testID="depart-value" style={text.muted}>{depart ? dayLabel(depart) : "No date chosen"}</Text>
      </Card>

      <Card title="Travellers">
        <Row><Text style={[text.body, { flex: 1 }]}>Adults (12+)</Text><Stepper testID="adults" label="adults" value={adults} min={1} max={9 - children} onChange={(n) => { setAdults(n); if (infants > n) setInfants(n); }} /></Row>
        <Row><Text style={[text.body, { flex: 1 }]}>Children (2–11)</Text><Stepper testID="children" label="children" value={children} min={0} max={9 - adults} onChange={setChildren} /></Row>
        <Row><Text style={[text.body, { flex: 1 }]}>Infants (under 2)</Text><Stepper testID="infants" label="infants" value={infants} min={0} max={adults} onChange={setInfants} /></Row>
        <Text style={text.muted}>Up to 9 seats; one infant per adult, on their lap.</Text>
      </Card>

      <Card title="Cabin">
        {cabins.map((c) => <Choice key={c.id} testID={`cabin-${c.id}`} label={c.label} on={cabin === c.id} onPress={() => setCabin(c.id)} />)}
      </Card>

      {errors.length ? (
        <View testID="search-errors" style={{ gap: space(1) }}>
          {errors.map((e) => <Message key={e} ok={false} testID="search-error">{e}</Message>)}
        </View>
      ) : null}
      <Button testID="search-flights" label="Search flights" onPress={search} />

      <Sheet visible={!!picking} onClose={() => setPicking(null)} title={picking === "from" ? "Flying from" : "Flying to"} testID="airport-sheet">
        <FlatList
          data={airports}
          keyExtractor={(a) => a.code}
          renderItem={({ item: a }) => (
            <Pressable testID={`airport-${a.code}`} accessibilityRole="button" accessibilityLabel={`${a.city} ${a.code}`} style={styles.option}
              onPress={() => { if (picking === "from") setFrom(a.code); else setTo(a.code); setPicking(null); }}>
              <Text style={text.body}>{a.city}</Text>
              <Text style={text.muted}>{a.code}</Text>
            </Pressable>
          )}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  select: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space(3), gap: 2 },
  swap: { alignSelf: "flex-end", paddingVertical: space(1), paddingHorizontal: space(2) },
  option: { flexDirection: "row", justifyContent: "space-between", paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.border },
});
