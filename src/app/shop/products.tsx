import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Chip } from "@/components/kit";
import { text } from "@/components/ui";
import { addToCart, cartTotals, categories, money, products, shop, type Category } from "@/lib/apps/shop";
import { colors, radius, space } from "@/theme";

type Sort = "featured" | "price-asc" | "price-desc" | "rating";
const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price ↑" },
  { id: "price-desc", label: "Price ↓" },
  { id: "rating", label: "Rating" },
];

export default function Products() {
  const router = useRouter();
  const { cart, user } = shop.useStore();
  const [category, setCategory] = useState<Category | null>(null);
  const [sort, setSort] = useState<Sort>("featured");
  const count = cartTotals(cart, null).count;

  const list = useMemo(() => {
    const l = products.filter((p) => !category || p.category === category);
    if (sort === "price-asc") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...l].sort((a, b) => b.rating - a.rating);
    return l;
  }, [category, sort]);

  return (
    <View testID="products-screen" style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: "Products",
          headerRight: () => (
            <Pressable testID="cart-link" accessibilityRole="button" accessibilityLabel={`Cart, ${count} item(s)`} onPress={() => router.push("/shop/cart")} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8 }}>
              <Text style={{ fontSize: 20 }}>🛒</Text>
              {count > 0 ? <Text testID="cart-badge" style={styles.badge}>{count}</Text> : null}
            </Pressable>
          ),
        }}
      />
      <FlatList
        testID="product-list"
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: space(4), gap: space(3) }}
        ListHeaderComponent={
          <View style={{ gap: space(3), marginBottom: space(1) }}>
            <Text testID="shop-user" style={text.muted}>Signed in as {user ?? "guest"}</Text>
            <View style={styles.row}>
              <Chip testID="category-all" label="All" on={!category} onPress={() => setCategory(null)} />
              {categories.map((c) => <Chip key={c} testID={`category-${c.toLowerCase()}`} label={c} on={category === c} onPress={() => setCategory(c)} />)}
            </View>
            <View style={styles.row}>
              {SORTS.map((s) => <Chip key={s.id} testID={`sort-${s.id}`} label={s.label} on={sort === s.id} onPress={() => setSort(s.id)} />)}
            </View>
          </View>
        }
        renderItem={({ item: p }) => {
          const out = p.stock === 0;
          return (
            <Pressable testID="product-card" accessibilityLabel={p.name} onPress={() => router.push({ pathname: "/shop/product/[id]", params: { id: p.id } })} style={styles.card}>
              <Text style={{ fontSize: 34 }}>{p.emoji}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text testID="product-name" style={text.strong}>{p.name}</Text>
                <Text style={text.muted}>{p.category} · ★ {p.rating}{p.badge ? ` · ${p.badge}` : ""}</Text>
                <Text testID="product-price" style={[text.strong, { color: colors.brandLight }]}>{money(p.price)}</Text>
              </View>
              <Pressable testID={`add-to-cart-${p.id}`} accessibilityRole="button" accessibilityLabel={out ? `${p.name} is out of stock` : `Add ${p.name} to cart`}
                accessibilityState={{ disabled: out }} disabled={out} onPress={() => addToCart(p.id, 1, p.colors[0])} style={[styles.add, out && { opacity: 0.45 }]}>
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13 }}>{out ? "Out of stock" : "Add"}</Text>
              </Pressable>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space(2) },
  card: { flexDirection: "row", alignItems: "center", gap: space(3), backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: space(4) },
  add: { backgroundColor: colors.brand, borderRadius: radius.pill, paddingVertical: space(2), paddingHorizontal: space(3.5) },
  badge: { color: "#fff", backgroundColor: colors.pink, borderRadius: 10, minWidth: 20, textAlign: "center", fontWeight: "800", fontSize: 12, paddingHorizontal: 5, overflow: "hidden" },
});
