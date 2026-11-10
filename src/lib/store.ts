import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/**
 * A small saved store for the practice apps (cart, orders, balances…), like the website's
 * persistentStore. State lives in memory and is written to AsyncStorage under "pqa:<key>", so it
 * survives a restart. "Reset app data" puts every store back to its starting state.
 */
type Store = { reset: () => void };
const registry: Store[] = [];

export function createStore<T extends object>(key: string, initial: T) {
  let state = initial;
  let changed = false; // set before the saved copy finished loading: keep what the user just did
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  void AsyncStorage.getItem(`pqa:${key}`)
    .then((raw) => { if (raw && !changed) { state = { ...initial, ...JSON.parse(raw) }; emit(); } })
    .catch(() => {});

  function set(patch: Partial<T> | ((s: T) => Partial<T>)) {
    changed = true;
    state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
    void AsyncStorage.setItem(`pqa:${key}`, JSON.stringify(state)).catch(() => {});
    emit();
  }

  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
  const get = () => state;
  const useStore = () => useSyncExternalStore(subscribe, get, get);

  registry.push({ reset: () => { state = initial; emit(); } });
  return { get, set, useStore };
}

/** Called after the saved keys are removed: every store goes back to its starting state. */
export const resetStores = () => registry.forEach((s) => s.reset());
