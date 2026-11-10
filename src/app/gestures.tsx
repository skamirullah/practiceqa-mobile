import { useRef, useState } from "react";
import { Animated, Dimensions, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Intro, Screen, text } from "@/components/ui";
import { colors, radius, space } from "@/theme";

const SLIDES = [
  { id: 1, title: "Locate", body: "Find elements by accessibility id first, then resource-id, then text." },
  { id: 2, title: "Act", body: "Tap, type, swipe and scroll the way a person would." },
  { id: 3, title: "Assert", body: "Wait for the result you expect instead of sleeping." },
  { id: 4, title: "Repeat", body: "Reset the app between tests so each one starts clean." },
];

export default function Gestures() {
  const [taps, setTaps] = useState(0);
  const [doubles, setDoubles] = useState(0);
  const [held, setHeld] = useState(false);
  const lastTap = useRef(0);
  const [slide, setSlide] = useState(0);
  const width = Dimensions.get("window").width - space(8) - space(8) - 2;

  function onDoublePress() {
    const now = Date.now();
    if (now - lastTap.current < 300) { setDoubles((d) => d + 1); lastTap.current = 0; }
    else lastTap.current = now;
  }

  return (
    <Screen testID="gestures-screen">
      <Intro>Each gesture updates a result label, so a test can check that it worked.</Intro>

      <Card title="Tap">
        <Button testID="tap-target" label="Tap me" onPress={() => setTaps((t) => t + 1)} />
        <Text testID="tap-count" style={text.body}>Taps: {taps}</Text>
      </Card>

      <Card title="Double tap">
        <Pressable testID="double-tap-target" accessibilityRole="button" accessibilityLabel="Double tap me" onPress={onDoublePress} style={styles.target}>
          <Text style={text.strong}>Double tap me</Text>
        </Pressable>
        <Text testID="double-tap-count" style={text.body}>Double taps: {doubles}</Text>
      </Card>

      <Card title="Long press">
        <Pressable testID="long-press-target" accessibilityRole="button" accessibilityLabel="Press and hold" delayLongPress={800} onLongPress={() => setHeld(true)} style={[styles.target, held && { borderColor: colors.success }]}>
          <Text style={text.strong}>Press and hold (0.8 s)</Text>
        </Pressable>
        <Text testID="long-press-result" style={held ? text.success : text.muted}>{held ? "Long press detected" : "Not pressed yet"}</Text>
        {held ? <Button testID="long-press-reset" label="Reset" variant="outline" onPress={() => setHeld(false)} /> : null}
      </Card>

      <DragAndDrop />

      <Card title="Swipe carousel">
        <View style={{ borderRadius: radius.md, overflow: "hidden" }}>
          <ScrollView testID="carousel" horizontal pagingEnabled showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / width))}
            onScroll={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / width))} scrollEventThrottle={100}>
            {SLIDES.map((s) => (
              <View key={s.id} testID={`carousel-slide-${s.id}`} style={[styles.slide, { width }]}>
                <Text style={[text.strong, { fontSize: 20 }]}>{s.id}. {s.title}</Text>
                <Text style={text.body}>{s.body}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
        <View style={{ flexDirection: "row", gap: space(2), justifyContent: "center" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {SLIDES.map((s, i) => <View key={s.id} style={[styles.dot, i === slide && { backgroundColor: colors.brand }]} />)}
        </View>
        <Text testID="carousel-position" style={[text.muted, { textAlign: "center" }]}>Slide {slide + 1} of {SLIDES.length}</Text>
      </Card>
    </Screen>
  );
}

/** Drag the chip into the box. The drop is judged by where the finger is let go. */
function DragAndDrop() {
  const [pos] = useState(() => new Animated.ValueXY());
  const zone = useRef<React.ComponentRef<typeof View>>(null);
  const [dropped, setDropped] = useState(false);
  const [dragging, setDragging] = useState(false);

  // The zone ref is read only when the finger lifts, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setDragging(true),
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        setDragging(false);
        zone.current?.measureInWindow((x, y, w, h) => {
          const inside = g.moveX >= x && g.moveX <= x + w && g.moveY >= y && g.moveY <= y + h;
          if (inside) setDropped(true);
          Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        });
      },
    }),
  );

  return (
    <Card title="Drag and drop">
      <View style={{ gap: space(4) }}>
        <Animated.View testID="drag-source" accessible accessibilityLabel="Draggable chip" style={[styles.chip, { transform: pos.getTranslateTransform(), zIndex: 2 }, dragging && { opacity: 0.85 }]} {...pan.panHandlers}>
          <Text style={{ color: "#fff", fontWeight: "800" }}>Drag me</Text>
        </Animated.View>
        <View ref={zone} testID="drop-zone" accessible accessibilityLabel={dropped ? "Drop zone, dropped" : "Drop zone"} style={[styles.zone, dropped && { borderColor: colors.success, backgroundColor: "#14532d33" }]}>
          <Text testID="drop-result" style={dropped ? text.success : text.muted}>{dropped ? "Dropped!" : "Drop here"}</Text>
        </View>
        {dropped ? <Button testID="drop-reset" label="Reset" variant="outline" onPress={() => setDropped(false)} /> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  target: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.md, padding: space(5), alignItems: "center" },
  chip: { alignSelf: "flex-start", backgroundColor: colors.pink, borderRadius: radius.pill, paddingVertical: space(3), paddingHorizontal: space(5) },
  zone: { height: 110, borderWidth: 2, borderStyle: "dashed", borderColor: colors.border, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  slide: { backgroundColor: colors.surface, padding: space(5), gap: space(2), minHeight: 130 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
});
