import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { bill, food, inr } from "@/lib/apps/food";
import { radius, space } from "@/theme";

/** The bar along the bottom once something is in the cart. */
export function CartBar() {
  const router = useRouter();
  const { cart } = food.useStore();
  if (cart.length === 0) return null;
  const count = cart.reduce((n, l) => n + l.qty, 0);
  return (
    <Pressable testID="view-cart" accessibilityRole="button" accessibilityLabel={`View cart, ${count} item(s), ${inr(bill(cart, 0, false).items)}`} onPress={() => router.push("/food/checkout")} style={styles.bar}>
      <Text testID="cart-count" style={styles.text}>{count} item{count === 1 ? "" : "s"} · {inr(bill(cart, 0, false).items)}</Text>
      <Text style={styles.text}>View cart ›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", left: space(4), right: space(4), bottom: space(6), flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#15803d", borderRadius: radius.md, padding: space(4) },
  text: { color: "#fff", fontWeight: "800" },
});
