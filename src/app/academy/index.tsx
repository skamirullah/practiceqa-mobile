import { Stack, useRouter } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Row, Screen, text } from "@/components/ui";
import { WEBSITE, lessonCount, lessonId, modulesFor, nextLessonOf, tracks } from "@/lib/academy/content";
import { academy, levelOf, streakOf, xpOf } from "@/lib/academy/progress";
import type { Lang } from "@/lib/academy/types";
import { colors, radius, space } from "@/theme";

export default function AcademyHome() {
  if (tracks.length === 0) return <NoLessons />;
  return <Dashboard />;
}

/** A build without the website's lessons: every public release, and any build from the public source. */
function NoLessons() {
  return (
    <Screen testID="academy-screen">
      <Stack.Screen options={{ title: "Academy" }} />
      <Card title="The lessons are on the website">
        <Text testID="academy-no-lessons" style={text.body}>The Academy&apos;s lessons, challenges and certificates are on the PracticeQAAutomation website. Sign in there to read them and keep your progress.</Text>
        <Button testID="open-academy-website" label="Open the Academy website" variant="outline" onPress={() => void Linking.openURL(`${WEBSITE}/academy`)} />
      </Card>
    </Screen>
  );
}

function Dashboard() {
  const router = useRouter();
  const { lessons, langs } = academy.useStore();
  const xp = xpOf(lessons);
  const level = levelOf(xp);
  const streak = streakOf(lessons);
  const langOf = (slug: string) => (langs[slug] ?? tracks.find((t) => t.slug === slug)!.languages[0]) as Lang;

  // Continue where the learner last finished a lesson; otherwise the first track.
  const last = Object.entries(lessons).sort((a, b) => a[1].localeCompare(b[1])).pop()?.[0]?.split("/")[0];
  const current = tracks.find((t) => t.slug === last) ?? tracks[0];
  const next = nextLessonOf(current, langOf(current.slug), lessons);

  return (
    <Screen testID="academy-screen">
      <Stack.Screen options={{ title: "Academy" }} />
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>Continue learning</Text>
        <Text testID="continue-title" style={styles.heroTitle}>{next ? next.lesson.title : `${current.title}: every lesson done`}</Text>
        {next ? <Text style={{ color: "#ffffffcc" }}>{current.title} · Module {next.module.n}</Text> : null}
        {next ? (
          <Pressable testID="resume-lesson" accessibilityRole="button" accessibilityLabel="Resume lesson" style={styles.heroButton}
            onPress={() => router.push({ pathname: "/academy/[track]/[module]/[lesson]", params: { track: current.slug, module: next.module.slug, lesson: next.lesson.slug } })}>
            <Text style={{ color: colors.background, fontWeight: "800" }}>Resume lesson</Text>
          </Pressable>
        ) : null}
      </View>

      <Row gap={2}>
        <Stat label="XP" value={xp.toLocaleString("en-US")} testID="stat-xp" />
        <Stat label="Level" value={level.name} testID="stat-level" />
        <Stat label="Streak" value={`${streak} day${streak === 1 ? "" : "s"}`} testID="stat-streak" />
      </Row>
      {level.next ? <Text testID="next-level" style={text.muted}>{level.toNext} XP to {level.next.name}</Text> : null}

      <Text accessibilityRole="header" style={styles.section}>Tracks</Text>
      {tracks.map((t) => {
        const lang = langOf(t.slug);
        const total = lessonCount(t, lang);
        const done = modulesFor(t, lang).reduce((n, m) => n + m.lessons.filter((l) => lessonId(t.slug, m.slug, l.slug) in lessons).length, 0);
        const pct = total ? Math.round((done / total) * 100) : 0;
        return (
          <Pressable key={t.slug} testID={`track-${t.slug}`} accessibilityRole="button" accessibilityLabel={`${t.title}, ${done} of ${total} lessons`} onPress={() => router.push({ pathname: "/academy/[track]", params: { track: t.slug } })} style={styles.track}>
            <Text style={text.strong}>{t.title}</Text>
            <Text style={text.muted} numberOfLines={2}>{t.description}</Text>
            <View style={styles.bar}><View style={[styles.fill, { width: `${pct}%` }]} /></View>
            <Text testID={`track-${t.slug}-progress`} style={text.muted}>{done} of {total} lessons · {modulesFor(t, lang).length} modules</Text>
          </Pressable>
        );
      })}

      <Button testID="open-interview-bank" label="Interview questions" variant="outline" onPress={() => router.push("/academy/interview")} />

      <Card title="On the website">
        <Text style={text.muted}>Labs, Interview Mode, the final assessment and certificates need your website account. Progress here stays on this device for now.</Text>
        <Button testID="open-academy-website" label="Open the Academy website" variant="outline" onPress={() => void Linking.openURL(`${WEBSITE}/academy`)} />
      </Card>
    </Screen>
  );
}

function Stat({ label, value, testID }: { label: string; value: string; testID: string }) {
  return (
    <View style={styles.stat}>
      <Text style={text.muted}>{label}</Text>
      <Text testID={testID} style={[text.strong, { fontSize: 18 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: "#6d28d9", borderRadius: radius.lg, padding: space(5), gap: space(2) },
  heroEyebrow: { color: "#ffffffbb", fontSize: 12, fontWeight: "800", letterSpacing: 2, textTransform: "uppercase" },
  heroTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  heroButton: { alignSelf: "flex-start", backgroundColor: "#fff", borderRadius: radius.pill, paddingVertical: space(2.5), paddingHorizontal: space(5), marginTop: space(2) },
  stat: { flex: 1, minWidth: 90, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space(3) },
  section: { color: colors.foreground, fontSize: 18, fontWeight: "800", marginTop: space(2) },
  track: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: space(4), gap: space(2) },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.surface, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: colors.brand },
});
