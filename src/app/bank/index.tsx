import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text } from "react-native";
import { Message } from "@/components/kit";
import { Button, Card, Field, Intro, Screen, text } from "@/components/ui";
import { BANK_USER, SECURITY_QUESTION, bank } from "@/lib/apps/bank";

/** Two-step sign-in: customer ID and password, then the security question. */
export default function BankLogin() {
  const router = useRouter();
  const { stage, failed } = bank.useStore();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const locked = failed >= 3;

  useEffect(() => { if (stage === "in") router.replace("/bank/dashboard"); }, [stage, router]);

  function step1() {
    setError(null);
    if (!/^\d{9}$/.test(id)) return setError("Customer ID must be 9 digits");
    if (!pw) return setError("Password is required");
    if (id !== BANK_USER.customerId || pw !== BANK_USER.password) {
      const n = failed + 1;
      bank.set({ failed: n });
      return setError(n >= 3 ? "Your login is locked after 3 failed attempts." : `Invalid customer ID or password. ${3 - n} attempt${3 - n === 1 ? "" : "s"} left.`);
    }
    bank.set({ stage: "security", failed: 0 });
  }

  function step2() {
    setError(null);
    if (answer.trim().toLowerCase() !== BANK_USER.answer) return setError("That answer doesn't match our records.");
    bank.set({ stage: "in" });
  }

  return (
    <Screen testID="bank-login-screen">
      <Stack.Screen options={{ title: "TrustBank" }} />
      <Intro>Customer ID {BANK_USER.customerId}, password {BANK_USER.password}, security answer &quot;{BANK_USER.answer}&quot;. Three wrong passwords lock the login.</Intro>
      {stage === "security" ? (
        <Card title="Step 2 of 2 · Security question">
          <Text testID="security-question" style={text.strong}>{SECURITY_QUESTION}</Text>
          <Field testID="security-answer" label="Security answer" value={answer} onChangeText={setAnswer} autoCapitalize="none" secureTextEntry />
          <Button testID="security-submit" label="Continue" onPress={step2} />
          <Button testID="back-to-step-1" label="Use a different account" variant="outline" onPress={() => { bank.set({ stage: "out" }); setError(null); }} />
          {error ? <Message ok={false} testID="login-error">{error}</Message> : null}
        </Card>
      ) : (
        <Card title="Step 1 of 2 · Sign in">
          <Field testID="customer-id" label="Customer ID" value={id} onChangeText={setId} keyboardType="number-pad" maxLength={9} editable={!locked} />
          <Field testID="bank-password" label="Password" value={pw} onChangeText={setPw} secureTextEntry autoCapitalize="none" editable={!locked} />
          <Button testID="bank-login" label={locked ? "Locked" : "Sign in"} onPress={step1} disabled={locked} />
          {error ? <Message ok={false} testID="login-error">{error}</Message> : null}
          {locked ? <Button testID="reset-lock" label="Unlock (practice reset)" variant="outline" onPress={() => { bank.set({ failed: 0 }); setError(null); }} /> : null}
        </Card>
      )}
    </Screen>
  );
}
