import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Choice, Line, Message, Stepper } from "@/components/kit";
import { Button, Card, Field, Row, Screen, text } from "@/components/ui";
import { COUPONS, SHIPPING, cartTotals, getProduct, money, setQty, shop, type Shipping } from "@/lib/apps/shop";
import { colors, space } from "@/theme";

export default function Cart() {
  const router = useRouter();
  const { cart, coupon, shipping } = shop.useStore();
  const totals = cartTotals(cart, coupon, shipping);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // The same checks and wording as the website's cart.
  function apply() {
    const c = code.replace(/\s+/g, "").toUpperCase();
    if (!c) return setMessage({ ok: false, text: "Enter a coupon code" });
    if (!COUPONS[c]) return setMessage({ ok: false, text: `“${c}” is not a valid coupon` });
    if (COUPONS[c].apply(totals.subtotal) === 0) return setMessage({ ok: false, text: `${c} needs a subtotal of at least $100` });
    shop.set({ coupon: c });
    setMessage({ ok: true, text: `${c} applied — ${COUPONS[c].label}` });
    setCode("");
  }

  if (cart.length === 0) {
    return (
      <Screen testID="cart-screen">
        <Stack.Screen options={{ title: "Cart" }} />
        <Card>
          <Text testID="cart-empty" style={text.body}>Your cart is empty.</Text>
          <Button testID="continue-shopping" label="Continue shopping" variant="outline" onPress={() => router.dismissTo("/shop/products")} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen testID="cart-screen">
      <Stack.Screen options={{ title: "Cart" }} />
      {cart.map((l) => {
        const p = getProduct(l.id);
        if (!p) return null;
        const key = `${l.id}-${l.color.toLowerCase()}`;
        return (
          <View key={key} testID={`cart-line-${key}`} collapsable={false} style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: space(4), gap: space(2) }}>
            <Row>
              <Text style={{ fontSize: 28 }}>{p.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text testID="cart-item-name" style={text.strong}>{p.name}</Text>
                <Text style={text.muted}>{l.color} · {money(p.price)} each</Text>
              </View>
              <Text testID={`line-total-${key}`} style={text.strong}>{money(p.price * l.qty)}</Text>
            </Row>
            <Row>
              <Stepper testID={`qty-${key}`} label={`${p.name} items`} value={l.qty} min={0} max={p.stock} onChange={(n) => setQty(l.id, l.color, n)} />
              <Pressable testID={`remove-${key}`} accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`} onPress={() => setQty(l.id, l.color, 0)} hitSlop={8}>
                <Text style={{ color: colors.danger, fontWeight: "700" }}>Remove</Text>
              </Pressable>
            </Row>
          </View>
        );
      })}

      <Card title="Coupon">
        <Text style={text.muted}>Try SAVE10 or FLAT20.</Text>
        <Field testID="coupon-input" label="Coupon code" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} />
        <Button testID="apply-coupon" label="Apply" variant="outline" onPress={apply} />
        {message ? <Message ok={message.ok} testID="coupon-message">{message.text}</Message> : null}
        {coupon ? (
          <Pressable testID="remove-coupon" accessibilityRole="button" onPress={() => { shop.set({ coupon: null }); setMessage(null); }}>
            <Text style={{ color: colors.brandLight, fontWeight: "700" }}>Remove {coupon}</Text>
          </Pressable>
        ) : null}
      </Card>

      <Card title="Delivery">
        {(Object.keys(SHIPPING) as Shipping[]).map((s) => (
          <Choice key={s} testID={`shipping-${s}`} label={SHIPPING[s].label}
            sub={s === "standard" ? `${money(SHIPPING.standard.price)} · free over $75` : money(SHIPPING[s].price)}
            on={shipping === s} onPress={() => shop.set({ shipping: s })} />
        ))}
      </Card>

      <Card title="Summary">
        <Line label={`Subtotal (${totals.count} item${totals.count === 1 ? "" : "s"})`} value={money(totals.subtotal)} testID="subtotal" />
        {totals.discount > 0 ? <Line label={`Discount (${coupon})`} value={`−${money(totals.discount)}`} testID="discount" tone="success" /> : null}
        <Line label="Shipping" value={totals.shippingCost === 0 ? "Free" : money(totals.shippingCost)} testID="shipping-cost" />
        <Line label="Tax (8%)" value={money(totals.tax)} testID="tax" />
        <Line label="Total" value={money(totals.total)} testID="total" strong />
      </Card>
      <Button testID="checkout" label="Checkout" onPress={() => router.push("/shop/checkout")} />
    </Screen>
  );
}
