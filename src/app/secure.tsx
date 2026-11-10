import { useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { Button, Card, Screen, text } from "@/components/ui";

export default function Secure() {
  const router = useRouter();
  const { user, remember } = useLocalSearchParams<{ user?: string; remember?: string }>();
  return (
    <Screen testID="secure-screen">
      <Card title="Secure area">
        <Text testID="login-success" style={text.success}>Login successful — welcome, {user ?? "student"}! (remember me: {remember ?? "off"})</Text>
        <Button testID="logout" label="Log out" variant="outline" onPress={() => router.dismissTo("/login")} />
      </Card>
    </Screen>
  );
}
