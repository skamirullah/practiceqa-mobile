import { Fragment } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, space } from "@/theme";

/**
 * Renders the Markdown the Academy lessons use: ### headings, paragraphs, **bold**, *italic*,
 * `code`, lists, > quotes (the interview tips), tables and fenced code. Nothing else is needed,
 * so there is no Markdown package to keep compatible with React Native.
 */
type Block =
  | { kind: "h"; text: string }
  | { kind: "p"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "code"; lang: string; text: string }
  | { kind: "table"; head: string[]; rows: string[][] };

const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function parseMarkdown(md: string): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) { i++; continue; }
    const fence = t.match(/^```(\S*)/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) body.push(lines[i++]);
      i++;
      blocks.push({ kind: "code", lang: fence[1], text: body.join("\n") });
      continue;
    }
    const h = t.match(/^#{1,6}\s+(.*)$/);
    if (h) { blocks.push({ kind: "h", text: h[1] }); i++; continue; }
    if (t.startsWith(">")) {
      const body: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) body.push(lines[i++].trim().replace(/^>\s?/, ""));
      blocks.push({ kind: "quote", text: body.join(" ") });
      continue;
    }
    if (t.startsWith("|") && lines[i + 1]?.trim().match(/^\|?\s*:?-{2,}/)) {
      const head = cells(t);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(cells(lines[i++]));
      blocks.push({ kind: "table", head, rows });
      continue;
    }
    const bullet = /^([-*]|\d+\.)\s+/;
    if (bullet.test(t)) {
      const ordered = /^\d+\./.test(t);
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        const l = lines[i].trim();
        if (bullet.test(l)) items.push(l.replace(bullet, ""));
        else items[items.length - 1] += ` ${l}`; // a wrapped list item
        i++;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,6}\s|>|\|)/.test(lines[i].trim()) && !bullet.test(lines[i].trim())) para.push(lines[i++].trim());
    blocks.push({ kind: "p", text: para.join(" ") });
  }
  return blocks;
}

/** **bold**, *italic* and `code` inside a line. */
function Inline({ text, style }: { text: string; style?: object }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).filter(Boolean);
  return (
    <Text style={[styles.text, style]}>
      {parts.map((p, i) =>
        p.startsWith("`") ? <Text key={i} style={styles.code}>{p.slice(1, -1)}</Text>
        : p.startsWith("**") ? <Text key={i} style={styles.bold}>{p.slice(2, -2)}</Text>
        : p.startsWith("*") && p.length > 2 ? <Text key={i} style={{ fontStyle: "italic" }}>{p.slice(1, -1)}</Text>
        : <Fragment key={i}>{p}</Fragment>,
      )}
    </Text>
  );
}

export function Markdown({ source, testID }: { source: string; testID?: string }) {
  const blocks = parseMarkdown(source);
  return (
    <View testID={testID} style={{ gap: space(3) }}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "h":
            return <Inline key={i} text={b.text} style={styles.h} />;
          case "p":
            return <Inline key={i} text={b.text} />;
          case "quote":
            return (
              <View key={i} testID={/interview tip/i.test(b.text) ? "interview-tip" : undefined} style={styles.quote}>
                <Inline text={b.text} />
              </View>
            );
          case "list":
            return (
              <View key={i} style={{ gap: space(1.5) }}>
                {b.items.map((it, k) => (
                  <View key={k} style={{ flexDirection: "row", gap: space(2) }}>
                    <Text style={[styles.text, { color: colors.brandLight, minWidth: 18 }]}>{b.ordered ? `${k + 1}.` : "•"}</Text>
                    <View style={{ flex: 1 }}><Inline text={it} /></View>
                  </View>
                ))}
              </View>
            );
          case "code":
            return (
              <View key={i} style={styles.codeBlock}>
                {b.lang ? <Text style={styles.codeLang}>{b.lang}</Text> : null}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <Text selectable style={styles.codeText}>{b.text}</Text>
                </ScrollView>
              </View>
            );
          case "table":
            return (
              <ScrollView key={i} horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.table}>
                  {[b.head, ...b.rows].map((row, r) => (
                    <View key={r} style={[styles.tr, r === 0 && { backgroundColor: colors.surface }]}>
                      {row.map((c, k) => (
                        <View key={k} style={styles.td}><Inline text={c} style={r === 0 ? styles.bold : undefined} /></View>
                      ))}
                    </View>
                  ))}
                </View>
              </ScrollView>
            );
        }
      })}
    </View>
  );
}

const mono = { fontFamily: "Menlo" as const };
const styles = StyleSheet.create({
  text: { color: colors.body, fontSize: 15, lineHeight: 23 },
  bold: { color: colors.foreground, fontWeight: "700" },
  code: { ...mono, color: colors.brandLight, backgroundColor: colors.surface, fontSize: 13 },
  h: { color: colors.foreground, fontSize: 18, fontWeight: "800", marginTop: space(2) },
  quote: { borderLeftWidth: 3, borderLeftColor: colors.brand, backgroundColor: colors.brandSoft, borderRadius: radius.sm, padding: space(3) },
  codeBlock: { backgroundColor: "#07060f", borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space(3), gap: space(1) },
  codeLang: { color: colors.muted, fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  codeText: { ...mono, color: colors.foreground, fontSize: 12.5, lineHeight: 19 },
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, overflow: "hidden" },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border },
  td: { width: 170, padding: space(2) },
});
