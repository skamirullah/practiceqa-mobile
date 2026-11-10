import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Animated, FlatList, PanResponder, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { text } from "@/components/ui";
import { load, save } from "@/lib/storage";
import { colors, radius, space } from "@/theme";

const TOTAL = 200;
const PAGE = 20;
const TOOLS = ["Selenium", "Playwright", "Cypress", "Appium", "WebdriverIO", "Maestro", "Espresso", "XCUITest", "Postman", "JMeter"];
const all = Array.from({ length: TOTAL }, (_, i) => ({ id: i + 1, title: `Test case #${i + 1}`, tool: TOOLS[i % TOOLS.length] }));
type Item = (typeof all)[number];

export default function Lists() {
  const [shown, setShown] = useState(PAGE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [deleted, setDeleted] = useState<number[]>([]);

  // Deleted rows stay deleted until "Reset app data".
  useEffect(() => { void load<number[]>("lists.deleted", []).then(setDeleted); }, []);
  const remove = (id: number) => setDeleted((d) => { const next = [...d, id]; void save("lists.deleted", next); return next; });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((i) => !deleted.includes(i.id) && (!q || i.title.toLowerCase().includes(q) || i.tool.toLowerCase().includes(q)));
  }, [query, deleted]);
  const visible = filtered.slice(0, shown);

  function more() {
    if (loadingMore || shown >= filtered.length) return;
    setLoadingMore(true);
    setTimeout(() => { setShown((s) => s + PAGE); setLoadingMore(false); }, 700);
  }

  function refresh() {
    setRefreshing(true);
    setTimeout(() => { setShown(PAGE); setRefreshedAt(new Date().toLocaleTimeString()); setRefreshing(false); }, 1000);
  }

  return (
    <View testID="lists-screen" style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.head}>
        <TextInput testID="list-search" accessibilityLabel="Search test cases" placeholder="Search by title or tool" placeholderTextColor={colors.muted}
          value={query} onChangeText={(q) => { setQuery(q); setShown(PAGE); }} autoCapitalize="none" autoCorrect={false} clearButtonMode="while-editing" style={styles.search} />
        <Text testID="list-count" style={text.muted}>
          Showing {visible.length} of {filtered.length}{refreshedAt ? ` · refreshed ${refreshedAt}` : ""} · swipe a row left to delete
        </Text>
      </View>
      <FlatList
        testID="list"
        data={visible}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => <Row item={item} onDelete={() => remove(item.id)} />}
        onEndReached={more}
        onEndReachedThreshold={0.3}
        refreshControl={<RefreshControl testID="list-refresh" refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} colors={[colors.brand]} />}
        ListEmptyComponent={<Text testID="list-empty" style={[text.muted, { textAlign: "center", padding: space(8) }]}>No test cases match “{query}”.</Text>}
        ListFooterComponent={
          loadingMore ? <ActivityIndicator testID="list-loading-more" color={colors.brand} style={{ padding: space(4) }} />
          : visible.length > 0 && visible.length >= filtered.length ? <Text testID="list-end" style={[text.muted, { textAlign: "center", padding: space(4) }]}>End of list</Text>
          : undefined
        }
        contentContainerStyle={{ padding: space(4), gap: space(2) }}
      />
    </View>
  );
}

/** A row that slides left with a finger; past a third of its width it is deleted. */
function Row({ item, onDelete }: { item: Item; onDelete: () => void }) {
  const [x] = useState(() => new Animated.Value(0));
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => x.setValue(Math.min(0, g.dx)),
      onPanResponderRelease: (_, g) => {
        if (g.dx < -120) Animated.timing(x, { toValue: -500, duration: 180, useNativeDriver: false }).start(onDelete);
        else Animated.spring(x, { toValue: 0, useNativeDriver: false }).start();
      },
      onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(),
    }),
  );

  return (
    <View style={styles.rowWrap}>
      <View style={styles.rowBehind}><Text style={{ color: "#fff", fontWeight: "800" }}>Delete</Text></View>
      <Animated.View testID={`list-item-${item.id}`} accessible accessibilityLabel={`${item.title}, ${item.tool}`} style={[styles.row, { transform: [{ translateX: x }] }]} {...pan.panHandlers}>
        <View style={{ flex: 1 }}>
          <Text testID={`list-item-${item.id}-title`} style={text.strong}>{item.title}</Text>
          <Text style={text.muted}>{item.tool}</Text>
        </View>
        {/* For tools and people who can't swipe: the same action as a button. */}
        <Pressable testID={`list-item-${item.id}-delete`} accessibilityRole="button" accessibilityLabel={`Delete ${item.title}`} onPress={onDelete} hitSlop={8}>
          <Text style={{ color: colors.muted, fontSize: 18 }}>✕</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { padding: space(4), paddingBottom: 0, gap: space(2) },
  search: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, color: colors.foreground, padding: space(3), fontSize: 15, minHeight: 44 },
  rowWrap: { borderRadius: radius.md, overflow: "hidden" },
  rowBehind: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#b91c1c", alignItems: "flex-end", justifyContent: "center", paddingRight: space(5) },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space(4) },
});
