import { Stack, useRouter } from "expo-router";
import { Text, View } from "react-native";
import { Button, Card, Row, Screen, text } from "@/components/ui";
import { BANK_USER, DAILY_LIMIT, accountMeta, bank, rupees, usedToday, type AccountId } from "@/lib/apps/bank";
import { colors, space } from "@/theme";

export default function BankDashboard() {
  const router = useRouter();
  const { balances, txns, used } = bank.useStore();
  const spent = usedToday(used);

  return (
    <Screen testID="bank-dashboard-screen">
      <Stack.Screen options={{ title: "Accounts" }} />
      <Text testID="welcome" style={[text.strong, { fontSize: 20 }]}>Welcome, {BANK_USER.name}</Text>
      {(Object.keys(accountMeta) as AccountId[]).map((a) => (
        <Card key={a} testID={`account-${a}`}>
          <Text style={text.muted}>{accountMeta[a].label} · {accountMeta[a].number}</Text>
          <Text testID={`balance-${a}`} style={[text.strong, { fontSize: 24 }]}>{rupees(balances[a])}</Text>
        </Card>
      ))}
      <Text testID="daily-limit" style={text.muted}>Transferred today: {rupees(spent)} of {rupees(DAILY_LIMIT)}</Text>
      <Button testID="go-transfer" label="Transfer money" onPress={() => router.push("/bank/transfer")} />

      <Card title="Recent transactions">
        {txns.slice(0, 8).map((t) => (
          <View key={t.id} testID={`txn-${t.ref}`} collapsable={false} style={{ paddingVertical: space(2), borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Row>
              <View style={{ flex: 1 }}>
                <Text style={text.body}>{t.description}</Text>
                <Text style={text.muted}>{t.date} · {t.ref}{t.status ? ` · ${t.status}` : ""}</Text>
              </View>
              <Text testID={`txn-${t.ref}-amount`} style={[text.strong, { color: t.type === "credit" ? colors.success : t.status ? colors.muted : colors.foreground }]}>
                {t.type === "credit" ? "+" : "−"}{rupees(t.amount)}
              </Text>
            </Row>
          </View>
        ))}
      </Card>
      <Button testID="bank-logout" label="Sign out" variant="outline" onPress={() => { bank.set({ stage: "out" }); router.replace("/bank"); }} />
    </Screen>
  );
}
