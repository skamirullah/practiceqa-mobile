import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Chip, Choice, Sheet } from "@/components/kit";
import { Button, Row, text } from "@/components/ui";
import { FLEX_EXTRA, airlines, airportLabel, duration, flights, flightsFor, inr, type Fare, type Flight } from "@/lib/apps/flights";
import { colors, radius, space } from "@/theme";

type Sort = "price" | "departure" | "duration";

export default function Results() {
  const router = useRouter();
  const { search } = flights.useStore();
  const [sort, setSort] = useState<Sort>("price");
  const [nonStop, setNonStop] = useState(false);
  const [chosen, setChosen] = useState<Flight | null>(null);
  const [fare, setFare] = useState<Fare>("basic");

  const list = useMemo(() => {
    if (!search) return [];
    const l = flightsFor(search.from, search.to, search.depart, search.cabin).filter((f) => !nonStop || f.stops === 0);
    return [...l].sort((a, b) => (sort === "price" ? a.price - b.price : sort === "duration" ? a.minutes - b.minutes : a.dep.localeCompare(b.dep)));
  }, [search, sort, nonStop]);

  if (!search) return <Text style={text.body}>Search first.</Text>;

  return (
    <View testID="flight-results-screen" style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: `${search.from} → ${search.to}` }} />
      <FlatList
        testID="flight-list"
        data={list}
        keyExtractor={(f) => f.id}
        contentContainerStyle={{ padding: space(4), gap: space(3) }}
        ListHeaderComponent={
          <View style={{ gap: space(3), marginBottom: space(1) }}>
            <Text testID="route-summary" style={text.muted}>{airportLabel(search.from)} → {airportLabel(search.to)} · {search.depart} · {search.adults + search.children + search.infants} traveller(s)</Text>
            <Row gap={2}>{(["price", "departure", "duration"] as Sort[]).map((s) => <Chip key={s} testID={`sort-${s}`} label={{ price: "Cheapest", departure: "Earliest", duration: "Fastest" }[s]} on={sort === s} onPress={() => setSort(s)} />)}</Row>
            <Row>
              <Switch testID="non-stop" accessibilityLabel="Non-stop only" value={nonStop} onValueChange={setNonStop} trackColor={{ true: colors.brand, false: colors.border }} thumbColor="#fff" />
              <Text style={text.body}>Non-stop only</Text>
            </Row>
            <Text testID="flight-count" style={text.muted}>{list.length} flight{list.length === 1 ? "" : "s"}</Text>
          </View>
        }
        renderItem={({ item: f }) => (
          <Pressable testID={`flight-${f.id}`} accessibilityRole="button" accessibilityLabel={`${f.number}, departs ${f.dep}, ${inr(f.price)}`} onPress={() => { setFare("basic"); setChosen(f); }} style={styles.card}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={text.strong}>{f.dep} → {f.arr}</Text>
              <Text style={text.muted}>{airlines.find((a) => a.code === f.airline)?.name} · {f.number}</Text>
              <Text style={text.muted}>{duration(f.minutes)} · {f.stops ? "1 stop" : "Non-stop"}</Text>
            </View>
            <Text testID={`flight-${f.id}-price`} style={[text.strong, { color: colors.brandLight, fontSize: 17 }]}>{inr(f.price)}</Text>
          </Pressable>
        )}
      />

      <Sheet visible={!!chosen} onClose={() => setChosen(null)} title={chosen ? `${chosen.number} · ${chosen.dep} → ${chosen.arr}` : ""} testID="fare-sheet">
        {chosen ? (
          <>
            <Choice testID="fare-basic" label={`Basic · ${inr(chosen.price)}`} sub="Cabin bag only · no changes" on={fare === "basic"} onPress={() => setFare("basic")} />
            <Choice testID="fare-flex" label={`Flex · ${inr(chosen.price + FLEX_EXTRA)}`} sub="15 kg check-in bag · free date change" on={fare === "flex"} onPress={() => setFare("flex")} />
            <Button testID="continue-to-travellers" label="Continue" onPress={() => { flights.set({ flight: chosen, fare, seats: {} }); setChosen(null); router.push("/flights/travellers"); }} />
          </>
        ) : null}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: space(3), backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: space(4) },
});
