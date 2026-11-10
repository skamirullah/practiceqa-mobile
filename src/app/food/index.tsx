import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Chip } from "@/components/kit";
import { Row, text } from "@/components/ui";
import { CartBar } from "@/components/food";
import { cuisines, restaurants } from "@/lib/apps/food";
import { colors, radius, space } from "@/theme";

type Sort = "relevance" | "rating" | "eta" | "cost";

export default function Restaurants() {
  const router = useRouter();
  const [cuisine, setCuisine] = useState<string | null>(null);
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("relevance");

  const list = useMemo(() => {
    const l = restaurants.filter((r) => (!cuisine || r.cuisine === cuisine) && (!vegOnly || r.veg));
    if (sort === "rating") return [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "eta") return [...l].sort((a, b) => a.eta - b.eta);
    if (sort === "cost") return [...l].sort((a, b) => a.costForTwo - b.costForTwo);
    return l;
  }, [cuisine, vegOnly, sort]);

  return (
    <View testID="restaurants-screen" style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "FoodDash" }} />
      <FlatList
        testID="restaurant-list"
        data={list}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: space(4), gap: space(3), paddingBottom: space(24) }}
        ListHeaderComponent={
          <View style={{ gap: space(3), marginBottom: space(1) }}>
            {/* A sideways list of filters: scroll it to reach the last cuisine. */}
            <ScrollView testID="cuisine-filters" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2) }}>
              <Chip testID="cuisine-all" label="All" on={!cuisine} onPress={() => setCuisine(null)} />
              {cuisines.map((c) => <Chip key={c.id} testID={`cuisine-${c.id}`} label={c.label} on={cuisine === c.id} onPress={() => setCuisine(c.id)} />)}
            </ScrollView>
            <Row>
              <Switch testID="veg-only" accessibilityLabel="Pure veg only" value={vegOnly} onValueChange={setVegOnly} trackColor={{ true: colors.success, false: colors.border }} thumbColor="#fff" />
              <Text style={text.body}>Pure veg only</Text>
            </Row>
            <Row gap={2}>
              {(["relevance", "rating", "eta", "cost"] as Sort[]).map((s) => (
                <Chip key={s} testID={`sort-${s}`} label={{ relevance: "Relevance", rating: "Rating", eta: "Fastest", cost: "Cost" }[s]} on={sort === s} onPress={() => setSort(s)} />
              ))}
            </Row>
            <Text testID="restaurant-count" style={text.muted}>{list.length} restaurant{list.length === 1 ? "" : "s"}</Text>
          </View>
        }
        ListEmptyComponent={<Text testID="no-restaurants" style={[text.muted, { textAlign: "center", padding: space(6) }]}>No restaurants match these filters.</Text>}
        renderItem={({ item: r }) => (
          <Pressable testID={`restaurant-${r.id}`} accessibilityRole="button" accessibilityLabel={r.name} onPress={() => router.push({ pathname: "/food/r/[id]", params: { id: r.id } })} style={styles.card}>
            <Text style={{ fontSize: 36 }}>{r.emoji}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text testID="restaurant-name" style={text.strong}>{r.name}</Text>
              <Text style={text.muted}>{cuisines.find((c) => c.id === r.cuisine)?.label} · {r.area}</Text>
              <Text style={text.body}>★ {r.rating} · {r.eta} min · ₹{r.costForTwo} for two{r.veg ? " · 🟢 Pure veg" : ""}</Text>
            </View>
          </Pressable>
        )}
      />
      <CartBar />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: space(3), backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: space(4) },
});
