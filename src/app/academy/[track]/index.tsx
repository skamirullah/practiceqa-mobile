import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Chip } from "@/components/kit";
import { Card, Row, Screen, text } from "@/components/ui";
import { getTrack, lessonId, moduleTitle, modulesFor, viewLesson } from "@/lib/academy/content";
import { academy } from "@/lib/academy/progress";
import { langNames, type Lang } from "@/lib/academy/types";
import { colors, space } from "@/theme";

export default function TrackScreen() {
  const router = useRouter();
  const { track: slug } = useLocalSearchParams<{ track: string }>();
  const t = getTrack(slug);
  const { lessons, langs } = academy.useStore();
  if (!t) return <Screen testID="track-missing"><Text style={text.body}>Track not found.</Text></Screen>;
  const lang = (langs[t.slug] ?? t.languages[0]) as Lang;

  return (
    <Screen testID="track-screen">
      <Stack.Screen options={{ title: t.title }} />
      <Text style={text.body}>{t.description}</Text>
      {t.languages.length > 1 ? (
        <View style={{ gap: space(2) }}>
          <Text style={text.strong}>Learn in</Text>
          <Row gap={2}>
            {t.languages.map((l) => (
              <Chip key={l} testID={`lang-${l}`} label={langNames[l]} on={lang === l} onPress={() => academy.set((s) => ({ langs: { ...s.langs, [t.slug]: l } }))} />
            ))}
          </Row>
        </View>
      ) : null}

      {modulesFor(t, lang).map((m) => {
        const done = m.lessons.filter((l) => lessonId(t.slug, m.slug, l.slug) in lessons).length;
        return (
          <Card key={m.slug} title={`Module ${m.n} · ${moduleTitle(m, lang)}`} testID={`module-${m.slug}`}>
            <Text testID={`module-${m.slug}-progress`} style={text.muted}>{done} of {m.lessons.length} lessons{m.lab ? ` · lab on the website: ${m.lab.appName}` : ""}</Text>
            {m.lessons.map((l, i) => {
              const id = lessonId(t.slug, m.slug, l.slug);
              const finished = id in lessons;
              const v = viewLesson(t, l, lang);
              return (
                <Pressable key={l.slug} testID={`lesson-${l.slug}`} accessibilityRole="button" accessibilityLabel={`Lesson ${i + 1}: ${v.title}${finished ? ", done" : ""}`}
                  onPress={() => router.push({ pathname: "/academy/[track]/[module]/[lesson]", params: { track: t.slug, module: m.slug, lesson: l.slug } })}
                  style={{ flexDirection: "row", gap: space(3), paddingVertical: space(2.5), borderTopWidth: 1, borderTopColor: colors.border }}>
                  <Text style={{ color: finished ? colors.success : colors.muted, fontWeight: "800" }}>{finished ? "✓" : i + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={text.body}>{v.title}</Text>
                    <Text style={text.muted}>{v.minutes} min</Text>
                  </View>
                </Pressable>
              );
            })}
          </Card>
        );
      })}
    </Screen>
  );
}
