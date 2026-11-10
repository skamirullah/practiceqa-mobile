import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { Button, Card, Screen, text } from "@/components/ui";
import { money, shop } from "@/lib/apps/shop";

export default function OrderPlaced() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = shop.useStore().orders.find((o) => o.id === id);
  return (
    <Screen testID="order-confirmation-screen">
      <Stack.Screen options={{ title: "Order placed", headerBackVisible: false }} />
      <Card title="Thank you for your order!">
        <Text testID="order-id" style={text.strong}>{id}</Text>
        {order ? <Text testID="order-summary" style={text.body}>{order.items} item(s) · {money(order.total)} · {order.payment === "cod" ? "Cash on delivery" : "Paid by card"} · to {order.city}</Text> : null}
        <Button testID="back-to-products" label="Back to products" onPress={() => router.dismissTo("/shop/products")} />
      </Card>
    </Screen>
  );
}
