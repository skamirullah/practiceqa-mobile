import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { Choice, Message, Sheet } from "@/components/kit";
import { Button, Card, Field, Screen, text } from "@/components/ui";
import {
  APPROVAL_THRESHOLD, MODES, PAYEES, TRANSFER_OTP, accountMeta, bank, needsApproval, newRef, rupees, today, transferErrors, usedToday, type AccountId, type Mode,
} from "@/lib/apps/bank";

export default function Transfer() {
  const router = useRouter();
  const { balances, used } = bank.useStore();
  const [from, setFrom] = useState<AccountId | null>(null);
  const [payee, setPayee] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<Mode | null>(null);
  const [remarks, setRemarks] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpErr, setOtpErr] = useState<string | null>(null);

  const value = Number(amount);

  function review() {
    const e = transferErrors({ from, payee, amount: value, mode, balance: from ? balances[from] : 0, used: usedToday(used) });
    setErrors(e);
    if (Object.keys(e).length === 0) { setOtp(""); setOtpErr(null); setOtpOpen(true); }
  }

  function verify() {
    if (otp !== TRANSFER_OTP) return setOtpErr("Incorrect OTP. Please try again.");
    const ref = newRef();
    const name = PAYEES.find((p) => p.id === payee)?.name ?? "";
    const pending = needsApproval(value);
    bank.set((s) => ({
      // A large transfer waits for approval: nothing leaves the account yet.
      balances: pending ? s.balances : { ...s.balances, [from!]: +(s.balances[from!] - value).toFixed(2) },
      used: { day: today(), amount: usedToday(s.used) + value },
      txns: [{ id: ref, date: today(), account: from!, description: `${mode!.toUpperCase()} / ${name}`, type: "debit", amount: value, ref, ...(pending ? { status: "Pending approval" as const } : {}) }, ...s.txns],
    }));
    setOtpOpen(false);
    router.replace({ pathname: "/bank/receipt", params: { ref, amount: String(value), payee: name, mode: mode!, pending: pending ? "1" : "0" } });
  }

  return (
    <Screen testID="transfer-screen">
      <Stack.Screen options={{ title: "Transfer" }} />
      <Card title="From">
        {(Object.keys(accountMeta) as AccountId[]).map((a) => (
          <Choice key={a} testID={`from-${a}`} label={accountMeta[a].label} sub={`Available ${rupees(balances[a])}`} on={from === a} onPress={() => setFrom(a)} />
        ))}
        {errors.from ? <Message ok={false} testID="error-from">{errors.from}</Message> : null}
      </Card>
      <Card title="To">
        {PAYEES.map((p) => <Choice key={p.id} testID={`payee-${p.id}`} label={p.name} sub={`${p.bank} · ${p.account}`} on={payee === p.id} onPress={() => setPayee(p.id)} />)}
        {errors.payee ? <Message ok={false} testID="error-payee">{errors.payee}</Message> : null}
      </Card>
      <Card title="Amount">
        <Field testID="amount" label="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" error={errors.amount} />
        {value >= APPROVAL_THRESHOLD && !errors.amount ? <Text testID="approval-note" style={text.muted}>Transfers of {rupees(APPROVAL_THRESHOLD)} or more wait for the branch manager&apos;s approval.</Text> : null}
        <Field testID="remarks" label="Remarks (optional)" value={remarks} onChangeText={setRemarks} maxLength={40} />
      </Card>
      <Card title="Mode">
        {MODES.map((m) => <Choice key={m.id} testID={`mode-${m.id}`} label={m.label} sub={m.sub} on={mode === m.id} onPress={() => setMode(m.id)} />)}
        {errors.mode ? <Message ok={false} testID="error-mode">{errors.mode}</Message> : null}
      </Card>
      <Button testID="review-transfer" label="Continue" onPress={review} />

      <Sheet visible={otpOpen} onClose={() => setOtpOpen(false)} title="Enter OTP" testID="otp-sheet">
        <Text style={text.muted}>We sent a 6-digit code to your phone. (It&apos;s {TRANSFER_OTP}.)</Text>
        <Field testID="otp-input" label="OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} textContentType="oneTimeCode" />
        {otpErr ? <Message ok={false} testID="otp-error">{otpErr}</Message> : null}
        <Button testID="verify-otp" label="Verify & transfer" onPress={verify} />
      </Sheet>
    </Screen>
  );
}
