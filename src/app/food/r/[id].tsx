import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { CartBar } from "@/components/food";
import { Choice, Stepper } from "@/components/kit";
import { Button, Row, text } from "@/components/ui";
import { addLine, changeQty, food, inr, restaurantById, unitPrice, type MenuItem } from "@/lib/apps/food";
import { colors, radius, space } from "@/theme";

export default function Menu() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = restaurantById(id);
  const { cart } = food.useStore();
  const [customising, setCustomising] = useState<MenuItem | null>(null);
  const [size, setSize] = useState("regular");
  const [toppings, setToppings] = useState<string[]>([]);
  const [conflict, setConflict] = useState<{ itemId: string; size?: string; toppings: string[] } | null>(null);

  if (!r) return <Text style={text.body}>Restaurant not found.</Text>;

  const sections = [...new Set(r.menu.map((m) => m.category))].map((c) => ({ title: c, data: r.menu.filter((m) => m.category === c) }));
  // Plain items have one cart line; customised ones can have several (one per size/toppings).
  const qtyOf = (itemId: string) => cart.filter((l) => l.itemId === itemId).reduce((n, l) => n + l.qty, 0);

  function add(itemId: string, s?: string, t: string[] = []) {
    if (!addLine(r!.id, itemId, s, t)) setConflict({ itemId, size: s, toppings: t });
  }

  return (
    <View testID="menu-screen" style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: r.name }} />
      <SectionList
        testID="menu-list"
        sections={sections}
        keyExtractor={(m) => m.id}
        stickySectionHeadersEnabled
        contentContainerStyle={{ padding: space(4), paddingBottom: space(24) }}
        ListHeaderComponent={<Text testID="menu-meta" style={[text.muted, { marginBottom: space(2) }]}>★ {r.rating} · {r.eta} min · {r.area}</Text>}
        renderSectionHeader={({ section }) => <Text accessibilityRole="header" style={styles.section}>{section.title}</Text>}
        renderItem={({ item: m }) => {
          const qty = qtyOf(m.id);
          const plainLine = cart.find((l) => l.key === `${m.id}|`);
          return (
            <View testID={`menu-item-${m.id}`} collapsable={false} style={styles.item}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={text.strong}>{m.veg ? "🟢" : "🔴"} {m.name}{m.bestseller ? "  ⭐ Bestseller" : ""}</Text>
                <Text style={text.muted}>{m.desc}</Text>
                <Text testID={`price-${m.id}`} style={text.body}>{inr(m.price)}{m.custom ? " onwards" : ""}</Text>
              </View>
              {m.custom ? (
                <Pressable testID={`customise-${m.id}`} accessibilityRole="button" accessibilityLabel={`Add ${m.name}, customisable`} style={styles.add}
                  onPress={() => { setSize("regular"); setToppings([]); setCustomising(m); }}>
                  <Text style={styles.addText}>{qty ? `${qty} · Add` : "Add +"}</Text>
                </Pressable>
              ) : plainLine ? (
                <Stepper testID={`qty-${m.id}`} label={m.name} value={plainLine.qty} min={0} onChange={(n) => (n > plainLine.qty ? add(m.id) : changeQty(plainLine.key, -1))} />
              ) : (
                <Pressable testID={`add-${m.id}`} accessibilityRole="button" accessibilityLabel={`Add ${m.name}`} style={styles.add} onPress={() => add(m.id)}>
                  <Text style={styles.addText}>Add</Text>
                </Pressable>
              )}
            </View>
          );
        }}
      />
      <CartBar />

      <Modal visible={!!customising} transparent animationType="slide" onRequestClose={() => setCustomising(null)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.55)" }} onPress={() => setCustomising(null)} accessibilityLabel="Close" testID="customise-backdrop" />
        {customising ? (
          <View testID="customise-sheet" style={styles.sheet}>
            <Text accessibilityRole="header" style={[text.strong, { fontSize: 18 }]}>{customising.name}</Text>
            <Text style={text.strong}>Size</Text>
            {customising.custom!.sizes.map((s) => (
              <Choice key={s.id} testID={`size-${s.id}`} label={s.label} sub={s.extra ? `+${inr(s.extra)}` : "Included"} on={size === s.id} onPress={() => setSize(s.id)} />
            ))}
            <Text style={text.strong}>Toppings</Text>
            {customising.custom!.toppings.map((t) => (
              <Choice key={t.id} kind="checkbox" testID={`topping-${t.id}`} label={t.label} sub={`+${inr(t.price)}`} on={toppings.includes(t.id)}
                onPress={() => setToppings((x) => (x.includes(t.id) ? x.filter((y) => y !== t.id) : [...x, t.id]))} />
            ))}
            <Button testID="add-customised" label={`Add item · ${inr(unitPrice(customising, size, toppings))}`} onPress={() => { add(customising.id, size, toppings); setCustomising(null); }} />
          </View>
        ) : null}
      </Modal>

      <Modal visible={!!conflict} transparent animationType="fade" onRequestClose={() => setConflict(null)}>
        <View style={styles.center}>
          <View testID="replace-cart-dialog" style={styles.dialog}>
            <Text accessibilityRole="header" style={[text.strong, { fontSize: 18 }]}>Replace cart items?</Text>
            <Text style={text.body}>Your cart has food from another restaurant. Start a new cart with {r.name}?</Text>
            <Row>
              <Button testID="replace-cart-no" label="No" variant="outline" style={{ flex: 1 }} onPress={() => setConflict(null)} />
              <Button testID="replace-cart-yes" label="Replace" style={{ flex: 1 }} onPress={() => {
                food.set({ cart: [], restaurantId: null });
                addLine(r.id, conflict!.itemId, conflict!.size, conflict!.toppings);
                setConflict(null);
              }} />
            </Row>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { color: colors.brandLight, fontWeight: "800", fontSize: 13, letterSpacing: 1, textTransform: "uppercase", backgroundColor: colors.background, paddingVertical: space(2) },
  item: { flexDirection: "row", alignItems: "center", gap: space(3), paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.border },
  add: { borderWidth: 1, borderColor: colors.success, borderRadius: radius.md, paddingVertical: space(2), paddingHorizontal: space(4) },
  addText: { color: colors.success, fontWeight: "800" },
  sheet: { maxHeight: "80%", backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space(5), paddingBottom: space(10), gap: space(2) },
  center: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: space(6) },
  dialog: { width: "100%", maxWidth: 420, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space(5), gap: space(3) },
});
