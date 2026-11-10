import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Chip, Message, Stepper } from "@/components/kit";
import { Button, Card, Row, Screen, text } from "@/components/ui";
import { addToCart, getProduct, money } from "@/lib/apps/shop";
import { colors, space } from "@/theme";

export default function ProductDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = getProduct(id);
  const [color, setColor] = useState(p?.colors[0] ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!p) {
    return (
      <Screen testID="product-missing">
        <Text style={text.body}>Product not found.</Text>
      </Screen>
    );
  }
  const out = p.stock === 0;

  return (
    <Screen testID="product-screen">
      <Stack.Screen options={{ title: p.name }} />
      <View style={{ alignItems: "center", paddingVertical: space(4) }}><Text style={{ fontSize: 72 }}>{p.emoji}</Text></View>
      <Text testID="detail-name" accessibilityRole="header" style={[text.strong, { fontSize: 22 }]}>{p.name}</Text>
      <Text testID="detail-price" style={[text.strong, { color: colors.brandLight, fontSize: 20 }]}>{money(p.price)}</Text>
      <Text style={text.body}>{p.description}</Text>
      <Text testID="detail-stock" style={out ? text.error : text.muted}>{out ? "Out of stock" : `${p.stock} in stock`}</Text>

      <Card title="Colour">
        <Row gap={2}>
          {p.colors.map((c) => <Chip key={c} testID={`color-${c.toLowerCase()}`} label={c} on={color === c} onPress={() => setColor(c)} />)}
        </Row>
      </Card>
      <Card title="Quantity">
        <Stepper testID="qty" label="items" value={qty} min={1} max={Math.max(1, p.stock)} onChange={setQty} />
        {p.stock > 0 && qty === p.stock ? <Text testID="qty-max" style={text.muted}>That&apos;s all we have.</Text> : null}
      </Card>
      <Button testID="detail-add-to-cart" label={out ? "Out of stock" : "Add to cart"} disabled={out} onPress={() => { addToCart(p.id, qty, color); setAdded(true); }} />
      {added ? <Message ok testID="added-message">Added {qty} × {p.name} ({color}) to your cart</Message> : null}
      {added ? <Button testID="go-to-cart" label="Go to cart" variant="outline" onPress={() => router.push("/shop/cart")} /> : null}
    </Screen>
  );
}
