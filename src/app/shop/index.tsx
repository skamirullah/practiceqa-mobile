import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Message } from "@/components/kit";
import { Button, Card, Field, Intro, Screen, text } from "@/components/ui";
import { SHOP_USERS, shop } from "@/lib/apps/shop";
import { space } from "@/theme";

export default function ShopLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function login() {
    setError(null);
    if (!username) return setError("Username is required");
    if (!password) return setError("Password is required");
    const user = SHOP_USERS[username];
    if (!user || user.password !== password) return setError("Username and password do not match any user in this service");
    if (username === "locked_user") return setError("Sorry, this user has been locked out.");
    setBusy(true);
    await new Promise((r) => setTimeout(r, username === "slow_user" ? 3000 : 400));
    setBusy(false);
    shop.set({ user: username });
    router.replace("/shop/products");
  }

  return (
    <Screen testID="shop-login-screen">
      <Stack.Screen options={{ title: "Nova Shop" }} />
      <Intro>The same shop, users and coupons as the website&apos;s Nova Shop. Every password is Demo@123.</Intro>
      <Card>
        <Field testID="username" label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
        <Field testID="password" label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" onSubmitEditing={() => void login()} />
        <Button testID="login-button" label="Log in" onPress={() => void login()} busy={busy} />
        {error ? <Message ok={false} testID="login-error">{error}</Message> : null}
      </Card>
      <Card title="Test users">
        <View style={{ gap: space(2) }}>
          {Object.entries(SHOP_USERS).map(([u, info]) => (
            <Text key={u} style={text.muted}><Text style={text.strong}>{u}</Text> · {info.note}</Text>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
