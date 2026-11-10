import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Chip, Choice, Line, Message, Stepper } from "@/components/kit";
import { Button, Card, Field, Row, Screen, text } from "@/components/ui";
import { PAYMENTS, PROMO, TIPS, addresses, bill, changeQty, findItem, food, inr, newFoodId, restaurantById } from "@/lib/apps/food";
import { space } from "@/theme";

export default function FoodCheckout() {
  const router = useRouter();
  const { cart, restaurantId } = food.useStore();
  const [address, setAddress] = useState("home");
  const [tip, setTip] = useState(0);
  const [payment, setPayment] = useState<string | null>(null);
  const [promo, setPromo] = useState("");
  const [applied, setApplied] = useState(false);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const b = bill(cart, tip, applied);

  function applyPromo() {
    const code = promo.replace(/\s+/g, "").toUpperCase();
    if (code !== PROMO.code) return setPromoMsg({ ok: false, text: "Invalid coupon" });
    if (b.items < PROMO.minOrder) return setPromoMsg({ ok: false, text: `Add items worth ₹${PROMO.minOrder - b.items} more to use ${PROMO.code}` });
    setApplied(true);
    setPromoMsg({ ok: true, text: `${PROMO.code} applied — 50% off up to ₹${PROMO.max}` });
  }

  function place() {
    if (!payment) return setError("Choose a payment method");
    const id = newFoodId();
    food.set((s) => ({ orders: [{ id, restaurantId: restaurantId!, lines: s.cart, total: b.total, placedAt: Date.now(), address, payment }, ...s.orders], cart: [], restaurantId: null }));
    router.replace({ pathname: "/food/track/[id]", params: { id } });
  }

  if (cart.length === 0) {
    return (
      <Screen testID="food-checkout-screen">
        <Stack.Screen options={{ title: "Cart" }} />
        <Card><Text testID="food-cart-empty" style={text.body}>Your cart is empty.</Text></Card>
      </Screen>
    );
  }

  return (
    <Screen testID="food-checkout-screen">
      <Stack.Screen options={{ title: "Cart" }} />
      <Card title={restaurantById(restaurantId ?? "")?.name ?? "Your order"}>
        {cart.map((l) => {
          const item = findItem(l.itemId)!;
          const extras = [item.custom?.sizes.find((s) => s.id === l.size)?.label, ...l.toppings.map((t) => item.custom?.toppings.find((x) => x.id === t)?.label)].filter(Boolean).join(", ");
          return (
            <View key={l.key} testID={`food-line-${l.itemId}`} collapsable={false} style={{ gap: space(1) }}>
              <Row>
                <View style={{ flex: 1 }}>
                  <Text style={text.strong}>{item.name}</Text>
                  {extras ? <Text style={text.muted}>{extras}</Text> : null}
                </View>
                <Stepper testID={`line-qty-${l.itemId}`} label={item.name} value={l.qty} min={0} onChange={(n) => changeQty(l.key, n - l.qty)} />
                <Text style={[text.strong, { minWidth: 60, textAlign: "right" }]}>{inr(l.unit * l.qty)}</Text>
              </Row>
            </View>
          );
        })}
      </Card>

      <Card title="Deliver to">
        {addresses.map((a) => <Choice key={a.id} testID={`address-${a.id}`} label={a.label} sub={a.line} on={address === a.id} onPress={() => setAddress(a.id)} />)}
      </Card>

      <Card title="Tip your delivery partner">
        <Row gap={2}>{TIPS.map((t) => <Chip key={t} testID={`tip-${t}`} label={t ? inr(t) : "No tip"} on={tip === t} onPress={() => setTip(t)} />)}</Row>
      </Card>

      <Card title="Offers">
        <Field testID="promo-input" label={`Promo code (try ${PROMO.code})`} value={promo} onChangeText={setPromo} autoCapitalize="characters" editable={!applied} />
        <Button testID="apply-promo" label={applied ? "Applied" : "Apply"} variant="outline" disabled={applied} onPress={applyPromo} />
        {promoMsg ? <Message ok={promoMsg.ok} testID="promo-message">{promoMsg.text}</Message> : null}
      </Card>

      <Card title="Bill">
        <Line label="Item total" value={inr(b.items)} testID="bill-items" />
        {b.discount ? <Line label="Promo discount" value={`−${inr(b.discount)}`} testID="bill-discount" tone="success" /> : null}
        <Line label="Delivery fee" value={b.delivery ? inr(b.delivery) : "Free"} testID="bill-delivery" />
        <Line label="Taxes (5%)" value={inr(b.taxes)} testID="bill-taxes" />
        {b.tip ? <Line label="Tip" value={inr(b.tip)} testID="bill-tip" /> : null}
        <Line label="To pay" value={inr(b.total)} testID="bill-total" strong />
      </Card>

      <Card title="Pay with">
        {PAYMENTS.map((p) => <Choice key={p.id} testID={`pay-${p.id}`} label={p.label} on={payment === p.id} onPress={() => { setPayment(p.id); setError(null); }} />)}
        {error ? <Message ok={false} testID="payment-error">{error}</Message> : null}
      </Card>
      <Button testID="place-food-order" label={`Place order · ${inr(b.total)}`} onPress={place} />
    </Screen>
  );
}
