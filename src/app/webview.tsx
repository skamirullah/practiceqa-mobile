import { useState } from "react";
import { Platform, Text, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { Card, Intro, Screen, text } from "@/components/ui";
import { colors } from "@/theme";

/**
 * A web form inside the app. Native locators can't see into it: switch Appium to the WEBVIEW
 * context and use CSS or XPath, then switch back to NATIVE_APP to check the native result below.
 */
const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0;padding:16px;background:${colors.surface};color:${colors.foreground};font:16px system-ui,-apple-system,sans-serif}
label{display:block;font-size:13px;font-weight:700;margin:12px 0 6px}
input,select{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid ${colors.border};background:${colors.card};color:${colors.foreground};font-size:16px}
button{margin-top:16px;width:100%;padding:12px;border:0;border-radius:999px;background:${colors.brand};color:#fff;font-weight:700;font-size:16px}
#result{margin-top:12px;color:${colors.success};font-weight:600}
</style></head><body>
<h2 id="web-title" style="margin:0 0 4px">Feedback (web)</h2>
<form id="feedback-form">
<label for="web-name">Name</label><input id="web-name" name="name" data-testid="web-name" autocomplete="off">
<label for="web-rating">Rating</label>
<select id="web-rating" name="rating" data-testid="web-rating"><option value="">Choose…</option><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select>
<button id="web-submit" type="submit" data-testid="web-submit">Send feedback</button>
</form>
<p id="result" data-testid="web-result" role="status"></p>
<script>
document.getElementById('feedback-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var name = document.getElementById('web-name').value.trim();
  var rating = document.getElementById('web-rating').value;
  var out = document.getElementById('result');
  if (!name || !rating) { out.style.color = '${colors.danger}'; out.textContent = 'Name and rating are required.'; return; }
  out.style.color = '${colors.success}';
  out.textContent = 'Thanks, ' + name + '! Rating: ' + rating;
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ name: name, rating: rating }));
});
</script></body></html>`;

export default function WebViewScreen() {
  const [message, setMessage] = useState<string | null>(null);

  function onMessage(e: WebViewMessageEvent) {
    try {
      const data = JSON.parse(e.nativeEvent.data) as { name: string; rating: string };
      setMessage(`Native app received: ${data.name}, rating ${data.rating}`);
    } catch {}
  }

  return (
    <Screen testID="webview-screen" scrollEnabled={false}>
      <Intro>The form below is a web page. Switch to the WEBVIEW context to fill it in, then back to NATIVE_APP to check the native label.</Intro>
      {Platform.OS === "web" ? (
        <Card><Text style={text.muted}>The webview runs in the Android and iOS app.</Text></Card>
      ) : (
        <View style={{ height: 380, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: colors.border }}>
          {/* webviewDebuggingEnabled lets Appium (and Chrome / Safari dev tools) attach to the page. */}
          <WebView testID="feedback-webview" source={{ html }} originWhitelist={["*"]} onMessage={onMessage} webviewDebuggingEnabled style={{ backgroundColor: colors.surface }} />
        </View>
      )}
      <Card title="Native side">
        <Text testID="native-received" style={message ? text.success : text.muted}>{message ?? "Waiting for the web form…"}</Text>
      </Card>
    </Screen>
  );
}
