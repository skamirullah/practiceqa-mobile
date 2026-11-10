import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Text, View } from "react-native";
import { ChallengeView } from "@/components/challenges";
import { Message } from "@/components/kit";
import { Markdown } from "@/components/markdown";
import { Button, Screen, text } from "@/components/ui";
import { WEBSITE, getModule, getTrack, lessonId, moduleTitle, viewLesson } from "@/lib/academy/content";
import { XP_LESSON, academy, finishLesson } from "@/lib/academy/progress";
import type { Lang } from "@/lib/academy/types";
import { space } from "@/theme";

export default function LessonScreen() {
  const router = useRouter();
  const p = useLocalSearchParams<{ track: string; module: string; lesson: string }>();
  const { lessons, langs } = academy.useStore();
  const t = getTrack(p.track);
  const m = t && getModule(t, p.module);
  const index = m ? m.lessons.findIndex((l) => l.slug === p.lesson) : -1;
  if (!t || !m || index < 0) return <Screen testID="lesson-missing"><Text style={text.body}>Lesson not found.</Text></Screen>;

  const lesson = m.lessons[index];
  const lang = (langs[t.slug] ?? t.languages[0]) as Lang;
  const v = viewLesson(t, lesson, lang);
  const id = lessonId(t.slug, m.slug, lesson.slug);
  const done = id in lessons;
  const next = m.lessons[index + 1];

  return (
    <Screen testID="lesson-screen">
      <Stack.Screen options={{ title: `Lesson ${index + 1} of ${m.lessons.length}` }} />
      <Text style={text.muted}>Module {m.n} · {moduleTitle(m, lang)} · {v.minutes} min</Text>
      <Text testID="lesson-title" accessibilityRole="header" style={[text.strong, { fontSize: 24 }]}>{v.title}</Text>
      <Markdown source={v.body} testID="lesson-body" />
      <ChallengeView key={id} challenge={v.challenge} solved={done} onSolved={() => finishLesson(id)} seed={id} webUrl={`${WEBSITE}/academy/${t.slug}/${m.slug}/${lesson.slug}`} />
      {done ? <Message ok testID="lesson-complete">Lesson complete · +{XP_LESSON} XP</Message> : null}
      <View style={{ gap: space(2) }}>
        {next ? (
          <Button testID="next-lesson" label="Next lesson" variant={done ? "primary" : "outline"}
            onPress={() => router.replace({ pathname: "/academy/[track]/[module]/[lesson]", params: { track: t.slug, module: m.slug, lesson: next.slug } })} />
        ) : (
          <Button testID="back-to-track" label={m.lab ? `Module done here · lab "${m.lab.title}" is on the website` : "Back to the track"} variant="outline"
            onPress={() => router.dismissTo({ pathname: "/academy/[track]", params: { track: t.slug } })} />
        )}
      </View>
    </Screen>
  );
}
