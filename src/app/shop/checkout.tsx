import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { Choice, Line, Message } from "@/components/kit";
import { Button, Card, Field, Screen, text } from "@/components/ui";
import { DECLINED_CARD, cartTotals, money, newOrderId, shop } from "@/lib/apps/shop";

export default function Checkout() {
  const router = useRouter();
  const { cart, coupon, shipping } = shop.useStore();
  const totals = cartTotals(cart, coupon, shipping);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [payment, setPayment] = useState<"card" | "cod">("card");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [declined, setDeclined] = useState(false);
  const [busy, setBusy] = useState(false);

  async function place() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Full name is required";
    if (!address.trim()) e.address = "Address is required";
    if (!city.trim()) e.city = "City is required";
    if (!/^\d{5,6}$/.test(zip)) e.zip = "Enter a 5 or 6 digit postal code";
    if (payment === "card") {
      if (!/^\d{16}$/.test(card.replace(/\s/g, ""))) e.card = "Card number must be 16 digits";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) e.expiry = "Use MM/YY";
      if (!/^\d{3}$/.test(cvv)) e.cvv = "CVV must be 3 digits";
    }
    setErrors(e);
    setDeclined(false);
    if (Object.keys(e).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1200)); // "processing payment"
    setBusy(false);
    if (payment === "card" && card.replace(/\s/g, "") === DECLINED_CARD) return setDeclined(true);
    const id = newOrderId();
    shop.set((s) => ({ orders: [{ id, total: totals.total, items: totals.count, name, city, payment, shipping }, ...s.orders], cart: [], coupon: null }));
    router.replace({ pathname: "/shop/done", params: { id } });
  }

  return (
    <Screen testID="checkout-screen">
      <Stack.Screen options={{ title: "Checkout" }} />
      <Card title="Shipping address">
        <Field testID="checkout-name" label="Full name" value={name} onChangeText={setName} error={errors.name} />
        <Field testID="checkout-address" label="Address" value={address} onChangeText={setAddress} error={errors.address} />
        <Field testID="checkout-city" label="City" value={city} onChangeText={setCity} error={errors.city} />
        <Field testID="checkout-zip" label="Postal code" value={zip} onChangeText={setZip} error={errors.zip} keyboardType="number-pad" maxLength={6} />
      </Card>
      <Card title="Payment">
        <Choice testID="payment-card" label="Card" on={payment === "card"} onPress={() => setPayment("card")} />
        <Choice testID="payment-cod" label="Cash on delivery" on={payment === "cod"} onPress={() => setPayment("cod")} />
        {payment === "card" ? (
          <>
            <Text style={text.muted}>Any 16 digits work, except {DECLINED_CARD}, which is always declined.</Text>
            <Field testID="card-number" label="Card number" value={card} onChangeText={setCard} error={errors.card} keyboardType="number-pad" maxLength={19} />
            <Field testID="card-expiry" label="Expiry (MM/YY)" value={expiry} onChangeText={setExpiry} error={errors.expiry} maxLength={5} />
            <Field testID="card-cvv" label="CVV" value={cvv} onChangeText={setCvv} error={errors.cvv} keyboardType="number-pad" secureTextEntry maxLength={3} />
          </>
        ) : null}
      </Card>
      <Card title="To pay">
        <Line label="Total" value={money(totals.total)} testID="checkout-total" strong />
      </Card>
      <Button testID="place-order" label={busy ? "Processing payment…" : "Place order"} busy={busy} onPress={() => void place()} disabled={cart.length === 0} />
      {declined ? <Message ok={false} testID="payment-error">Your card was declined. Try a different card or choose Cash on delivery.</Message> : null}
    </Screen>
  );
}
