import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { Line } from "@/components/kit";
import { Button, Card, Screen, text } from "@/components/ui";
import { rupees } from "@/lib/apps/bank";

export default function Receipt() {
  const router = useRouter();
  const p = useLocalSearchParams<{ ref: string; amount: string; payee: string; mode: string; pending: string }>();
  const pending = p.pending === "1";
  return (
    <Screen testID="receipt-screen">
      <Stack.Screen options={{ title: "Receipt", headerBackVisible: false }} />
      <Card title={pending ? "Sent for approval" : "Transfer successful"}>
        <Text testID="transfer-status" style={pending ? text.strong : text.success}>{pending ? "Pending approval" : "Completed"}</Text>
        <Line label="Reference" value={p.ref} testID="receipt-ref" />
        <Line label="Amount" value={rupees(Number(p.amount))} testID="receipt-amount" />
        <Line label="To" value={p.payee} testID="receipt-payee" />
        <Line label="Mode" value={p.mode.toUpperCase()} testID="receipt-mode" />
        {pending ? <Text style={text.muted}>The money leaves your account once the branch manager approves it.</Text> : null}
      </Card>
      <Button testID="back-to-accounts" label="Back to accounts" onPress={() => router.dismissTo("/bank/dashboard")} />
    </Screen>
  );
}
