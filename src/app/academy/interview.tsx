import raw from "@/content/interview.json";
import { Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Chip } from "@/components/kit";
import { Markdown } from "@/components/markdown";
import { Row, text } from "@/components/ui";
import { academy } from "@/lib/academy/progress";
import { colors, radius, space } from "@/theme";

/** The website's public interview question bank, bundled for reading offline. */
type Question = { id: string; track: string; kind: string; level: string; q: string; a: string; code?: { lang: string; text: string } };
const bank = raw as unknown as { tracks: Record<string, string>; levels: string[]; kinds: Record<string, string>; questions: Question[] };

export default function InterviewBank() {
  const { known } = academy.useStore();
  const [track, setTrack] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bank.questions.filter((x) => (!track || x.track === track) && (!level || x.level === level) && (!q || x.q.toLowerCase().includes(q) || x.a.toLowerCase().includes(q)));
  }, [track, level, query]);
  const knownCount = list.filter((x) => known[x.id]).length;

  return (
    <View testID="interview-bank-screen" style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Interview questions" }} />
      <FlatList
        testID="question-list"
        data={list}
        keyExtractor={(x) => x.id}
        initialNumToRender={15}
        contentContainerStyle={{ padding: space(4), gap: space(2) }}
        ListHeaderComponent={
          <View style={{ gap: space(3), marginBottom: space(2) }}>
            <TextInput testID="question-search" accessibilityLabel="Search questions" placeholder="Search questions and answers" placeholderTextColor={colors.muted}
              value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} style={styles.search} />
            <ScrollView testID="track-filters" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2) }}>
              <Chip testID="filter-track-all" label="All topics" on={!track} onPress={() => setTrack(null)} />
              {Object.entries(bank.tracks).map(([k, label]) => <Chip key={k} testID={`filter-track-${k}`} label={label} on={track === k} onPress={() => setTrack(k)} />)}
            </ScrollView>
            <Row gap={2}>
              <Chip testID="filter-level-all" label="Any level" on={!level} onPress={() => setLevel(null)} />
              {bank.levels.map((l) => <Chip key={l} testID={`filter-level-${l.replace(/\W+/g, "-").toLowerCase()}`} label={l} on={level === l} onPress={() => setLevel(l)} />)}
            </Row>
            <Text testID="question-count" style={text.muted}>{list.length} question{list.length === 1 ? "" : "s"} · {knownCount} marked as known</Text>
          </View>
        }
        ListEmptyComponent={<Text testID="no-questions" style={[text.muted, { textAlign: "center", padding: space(6) }]}>No questions match.</Text>}
        renderItem={({ item: x }) => {
          const expanded = open === x.id;
          return (
            <View testID={`question-${x.id}`} collapsable={false} style={styles.card}>
              <Pressable testID={`question-${x.id}-toggle`} accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={x.q} onPress={() => setOpen(expanded ? null : x.id)}>
                <Text style={text.muted}>{bank.tracks[x.track] ?? x.track} · {x.level} · {bank.kinds[x.kind] ?? x.kind}{known[x.id] ? " · ✓ known" : ""}</Text>
                <Text style={text.strong}>{x.q}</Text>
              </Pressable>
              {expanded ? (
                <View style={{ gap: space(2) }}>
                  <Markdown source={x.a} testID={`question-${x.id}-answer`} />
                  {x.code ? <Markdown source={`\`\`\`${x.code.lang}\n${x.code.text}\n\`\`\``} /> : null}
                  <Pressable testID={`question-${x.id}-known`} accessibilityRole="checkbox" accessibilityState={{ checked: !!known[x.id] }}
                    onPress={() => academy.set((s) => { const k = { ...s.known }; if (k[x.id]) delete k[x.id]; else k[x.id] = true; return { known: k }; })}>
                    <Text style={{ color: known[x.id] ? colors.success : colors.brandLight, fontWeight: "700" }}>{known[x.id] ? "✓ I know this" : "Mark as known"}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, color: colors.foreground, padding: space(3), fontSize: 15, minHeight: 44 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space(4), gap: space(2) },
});
