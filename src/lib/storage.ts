import AsyncStorage from "@react-native-async-storage/async-storage";
import { resetStores } from "@/lib/store";

/**
 * What the practice screens remember between launches. Every key starts with "pqa:", so
 * "Reset app data" (and a test suite's clean start) can clear exactly what the app saved.
 */
const PREFIX = "pqa:";

export async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function save(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {}
}

export async function resetAppData() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  await AsyncStorage.multiRemove(keys);
  resetStores();
}
