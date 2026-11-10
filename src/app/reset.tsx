import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { resetAppData } from "@/lib/storage";
import { colors } from "@/theme";

/** practiceqa://reset — clears saved app data and lands on the home screen, for repeatable test runs. */
export default function Reset() {
  const router = useRouter();
  useEffect(() => {
    void resetAppData().then(() => router.replace("/"));
  }, [router]);
  return (
    <View testID="reset-screen" style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator color={colors.brand} />
    </View>
  );
}
