import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, Switch, Text, TextInput, View } from "react-native";
import { Button, Card, Field, Intro, Row, Screen, text } from "@/components/ui";
import { load, save } from "@/lib/storage";
import { colors, space } from "@/theme";

// The same rules as the website's login form (/elements/login-form).
const VALID_USER = "student";
const VALID_PASS = "Password123";
const MAX_ATTEMPTS = 3;

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const locked = attempts >= MAX_ATTEMPTS;

  // A remembered username is filled in on the next launch.
  useEffect(() => {
    void load<string | null>("login.remembered", null).then((u) => {
      if (u) { setUsername(u); setRemember(true); }
    });
  }, []);

  async function submit() {
    if (locked) return;
    if (!username || !password) {
      setError("Both username and password are required.");
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 800)); // a short "server" delay: wait for the result, don't sleep
    setBusy(false);
    if (username === VALID_USER && password === VALID_PASS) {
      setError(null);
      setAttempts(0);
      await save("login.remembered", remember ? username : null);
      router.push({ pathname: "/secure", params: { user: username, remember: remember ? "on" : "off" } });
      return;
    }
    const next = attempts + 1;
    setAttempts(next);
    setError(next >= MAX_ATTEMPTS ? "Too many failed attempts. Account locked — reopen this screen to try again." : "Invalid username or password.");
  }

  return (
    <Screen testID="login-screen">
      <Intro>Valid credentials: username &quot;{VALID_USER}&quot;, password &quot;{VALID_PASS}&quot;. Three wrong attempts lock the form.</Intro>
      <Card>
        <Field
          testID="login-username"
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          editable={!locked}
        />
        <View style={{ gap: space(1.5) }}>
          <Text style={{ color: colors.body, fontSize: 13, fontWeight: "700" }}>Password</Text>
          <Row gap={2}>
            <TextInput
              ref={passwordRef}
              testID="login-password"
              accessibilityLabel="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!show}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
              editable={!locked}
              placeholderTextColor={colors.muted}
              style={{ flex: 1, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 12, color: colors.foreground, padding: 12, fontSize: 15, minHeight: 44 }}
            />
            <Pressable testID="login-toggle-password" accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"} onPress={() => setShow((s) => !s)} hitSlop={8}>
              <Text style={{ color: colors.brandLight, fontWeight: "700" }}>{show ? "Hide" : "Show"}</Text>
            </Pressable>
          </Row>
        </View>
        <Row>
          <Switch testID="login-remember" accessibilityLabel="Remember me" value={remember} onValueChange={setRemember} disabled={locked}
            trackColor={{ true: colors.brand, false: colors.border }} thumbColor="#ffffff" />
          <Text style={text.body}>Remember me</Text>
        </Row>
        <Button testID="login-submit" label={locked ? "Account locked" : "Log in"} onPress={() => void submit()} busy={busy} disabled={locked} />
        {error ? <Text testID="login-error" accessibilityRole="alert" style={text.error}>{error}</Text> : null}
        {attempts > 0 && !locked ? <Text testID="attempts-remaining" style={text.muted}>{MAX_ATTEMPTS - attempts} attempt(s) remaining</Text> : null}
      </Card>
    </Screen>
  );
}
