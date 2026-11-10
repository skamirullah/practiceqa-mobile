import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Message } from "@/components/kit";
import { Markdown } from "@/components/markdown";
import { Button, Card, text } from "@/components/ui";
import type { Challenge, ChoiceChallenge, LocatorChallenge, OrderChallenge } from "@/lib/academy/types";
import { colors, radius, space } from "@/theme";

/** A lesson's challenge. `onSolved` runs once the learner gets it right. */
export function ChallengeView({ challenge, solved, onSolved, webUrl, seed }: { challenge: Challenge; solved: boolean; onSolved: () => void; webUrl: string; seed: string }) {
  if (challenge.type === "order") return <Order challenge={challenge} solved={solved} onSolved={onSolved} seed={seed} />;
  if (challenge.type === "locator") return <Locator challenge={challenge} solved={solved} onSolved={onSolved} webUrl={webUrl} />;
  return <Choice challenge={challenge} solved={solved} onSolved={onSolved} />;
}

function Choice({ challenge, solved, onSolved }: { challenge: ChoiceChallenge; solved: boolean; onSolved: () => void }) {
  const [picked, setPicked] = useState<number | null>(solved ? challenge.answer : null);
  const [checked, setChecked] = useState<number | null>(solved ? challenge.answer : null);
  const right = checked === challenge.answer;

  return (
    <Card title={challenge.type === "predict" ? "Challenge · What happens?" : "Challenge"} testID="challenge">
      <Text testID="challenge-question" style={text.strong}>{challenge.question}</Text>
      {challenge.code ? <Markdown source={`\`\`\`${challenge.code.lang}\n${challenge.code.text}\n\`\`\``} /> : null}
      {challenge.options.map((o, i) => {
        const wrong = checked === i && !right;
        const correct = right && i === challenge.answer;
        return (
          <Pressable key={i} testID={`option-${i}`} accessibilityRole="radio" accessibilityState={{ checked: picked === i }} accessibilityLabel={o}
            disabled={right} onPress={() => { setPicked(i); setChecked(null); }}
            style={[styles.option, picked === i && { borderColor: colors.brand, backgroundColor: colors.brandSoft }, wrong && styles.wrong, correct && styles.right]}>
            <Text style={text.body}>{o}</Text>
          </Pressable>
        );
      })}
      {!right ? (
        <Button testID="check-answer" label="Check" disabled={picked === null} onPress={() => { setChecked(picked); if (picked === challenge.answer) onSolved(); }} />
      ) : null}
      {checked !== null && !right ? <Message ok={false} testID="challenge-result">Not quite. Try another answer.</Message> : null}
      {right ? (
        <View style={{ gap: space(2) }}>
          <Message ok testID="challenge-result">Correct!</Message>
          <Text testID="challenge-why" style={text.body}>{challenge.why}</Text>
        </View>
      ) : null}
    </Card>
  );
}

/** A fixed shuffle per lesson, so the starting order is the same on every visit (and for every test run). */
function shuffled<T>(items: T[], seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = items.map((v, i) => ({ v, i, k: ((h ^ Math.imul(i + 1, 2654435761)) >>> 0) % 100003 }));
  out.sort((a, b) => a.k - b.k);
  // Never start already in the right order.
  if (out.every((o, i) => o.i === i) && out.length > 1) out.reverse();
  return out.map((o) => o.i);
}

function Order({ challenge, solved, onSolved, seed }: { challenge: OrderChallenge; solved: boolean; onSolved: () => void; seed: string }) {
  const pool = useMemo(() => shuffled(challenge.steps, seed), [challenge.steps, seed]);
  const [chosen, setChosen] = useState<number[]>(solved ? challenge.steps.map((_, i) => i) : []);
  const [result, setResult] = useState<"right" | "wrong" | null>(solved ? "right" : null);
  const left = pool.filter((i) => !chosen.includes(i));
  const mono = challenge.code ? { fontFamily: "Menlo", fontSize: 13 } : null;

  function check() {
    const ok = chosen.every((s, i) => s === i);
    setResult(ok ? "right" : "wrong");
    if (ok) onSolved();
  }

  return (
    <Card title="Challenge · Put them in order" testID="challenge">
      <Text testID="challenge-question" style={text.strong}>{challenge.prompt}</Text>
      <Text style={text.muted}>Tap the steps in order. Tap a placed step to send it back.</Text>
      <View testID="order-answer" style={{ gap: space(2) }}>
        {chosen.map((s, pos) => (
          <Pressable key={s} testID={`placed-${pos}`} accessibilityRole="button" accessibilityLabel={`Step ${pos + 1}: ${challenge.steps[s]}. Tap to remove`} disabled={result === "right"}
            onPress={() => { setChosen((c) => c.filter((x) => x !== s)); setResult(null); }}
            style={[styles.option, { borderColor: colors.brand }, result === "right" && styles.right]}>
            <Text style={[text.body, mono]}><Text style={text.strong}>{pos + 1}. </Text>{challenge.steps[s]}</Text>
          </Pressable>
        ))}
      </View>
      {left.length ? (
        <View testID="order-pool" style={{ gap: space(2) }}>
          {left.map((s) => (
            <Pressable key={s} testID={`step-${s}`} accessibilityRole="button" accessibilityLabel={challenge.steps[s]} onPress={() => { setChosen((c) => [...c, s]); setResult(null); }} style={[styles.option, styles.pool]}>
              <Text style={[text.body, mono]}>{challenge.steps[s]}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {result !== "right" ? <Button testID="check-answer" label="Check" disabled={left.length > 0} onPress={check} /> : null}
      {result === "wrong" ? <Message ok={false} testID="challenge-result">Not quite. Tap a step to move it and try again.</Message> : null}
      {result === "right" ? (
        <View style={{ gap: space(2) }}>
          <Message ok testID="challenge-result">Correct!</Message>
          <Text testID="challenge-why" style={text.body}>{challenge.why}</Text>
        </View>
      ) : null}
    </Card>
  );
}

function Locator({ challenge, solved, onSolved, webUrl }: { challenge: LocatorChallenge; solved: boolean; onSolved: () => void; webUrl: string }) {
  return (
    <Card title="Challenge · Locator Playground" testID="challenge">
      <Text testID="challenge-question" style={text.strong}>{challenge.task}</Text>
      <Text style={text.muted}>This one needs the Locator Playground, which runs on the website. Try it there, then mark it done here.</Text>
      <Button testID="open-on-website" label="Open on the website" variant="outline" onPress={() => void Linking.openURL(webUrl)} />
      {challenge.hints.length ? (
        <ScrollView style={{ maxHeight: 160 }}>
          {challenge.hints.map((h, i) => <Text key={i} style={text.muted}>Hint {i + 1}: {h}</Text>)}
        </ScrollView>
      ) : null}
      {solved ? <Message ok testID="challenge-result">Done</Message> : <Button testID="mark-done" label="I've done it" onPress={onSolved} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space(3), backgroundColor: colors.card },
  pool: { borderStyle: "dashed" },
  wrong: { borderColor: colors.danger, backgroundColor: "#7f1d1d33" },
  right: { borderColor: colors.success, backgroundColor: "#14532d33" },
});
