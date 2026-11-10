import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Button, Card, Screen, text } from "@/components/ui";
import { STAGES, food, inr, restaurantById, stageAt } from "@/lib/apps/food";
import { colors, space } from "@/theme";

/** Live tracking: the order moves one stage every 3 seconds. Wait for "Delivered", don't sleep. */
export default function Track() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = food.useStore().orders.find((o) => o.id === id);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  if (!order) return <Screen testID="track-screen"><Text style={text.body}>Order not found.</Text></Screen>;
  const stage = stageAt(order, now);

  return (
    <Screen testID="track-screen">
      <Stack.Screen options={{ title: "Track order", headerBackVisible: false }} />
      <Card title={`Order ${order.id}`}>
        <Text style={text.muted}>{restaurantById(order.restaurantId)?.name} · {inr(order.total)}</Text>
        <Text testID="order-stage" accessibilityLiveRegion="polite" style={[text.strong, { fontSize: 20, color: stage === STAGES.length - 1 ? colors.success : colors.foreground }]}>{STAGES[stage]}</Text>
        <View style={{ gap: space(2) }}>
          {STAGES.map((s, i) => (
            <Text key={s} testID={`stage-${i}`} accessibilityState={{ checked: i <= stage }} style={i <= stage ? text.success : text.muted}>{i <= stage ? "●" : "○"}  {s}</Text>
          ))}
        </View>
      </Card>
      <Button testID="order-more" label="Back to restaurants" variant="outline" onPress={() => router.dismissTo("/food")} />
    </Screen>
  );
}
