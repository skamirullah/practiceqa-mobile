# PracticeQA Mobile

An Android and iOS app built to be automated: practise Appium, Maestro, Espresso and XCUITest on real native screens.
It is the mobile companion to [practiceqaautomation.com](https://www.practiceqaautomation.com).

Built with Expo (SDK 58) and React Native, so the controls are native: `testID` becomes `resource-id` on Android and
`accessibilityIdentifier` on iOS.

## Academy

The website's Selenium, Playwright and Cypress lessons (127 lessons in five languages) with their challenges, plus the
public interview question bank (502 questions), bundled so they work offline. Progress, XP, levels and streaks follow
the website's rules but stay on the device for now.

Labs, Interview Mode, the final assessment and certificates stay on the website: they are marked on its server, and
their answers must not ship inside an app anyone can unpack. Locator challenges open the website's Locator Playground.

Update the lessons after they change on the website:

```bash
npm run sync:academy        # expects the website repo next to this one, or set PQA_WEB=/path/to/it
```

The script refuses to write the content if assessment answers, Interview Mode keys or lab checks would be included.

The lessons are not in this repository (they are signed-in content on the website). `npm install` runs the sync: with
the website repo next to this one it copies them; without it the app still builds, and the Academy says its lessons
aren't included. Cloud builds use `.easignore`, so they upload the synced lessons. The interview question bank is
public and is in the repo.

## Practice apps

Four full flows, with the same test data and rules as the website's apps, so one scenario can be automated on both.

| App | Test data | What to practise |
| --- | --- | --- |
| Nova Shop | `demo_user`, `locked_user`, `slow_user` (password `Demo@123`); coupons `SAVE10`, `FLAT20`; card `4000000000000002` is always declined | Login errors, filters and sorting, product options, cart quantities, coupons, delivery choice, checkout validation, a declined card |
| TrustBank | Customer ID `100200300`, password `Bank@123`, security answer `greenwood`, OTP `246810` | Two-step login with lockout, transfer rules (balance, ₹50,000 daily limit, RTGS minimum), OTP, approval for ₹25,000 or more |
| FoodDash | Promo `FEAST50` (50% off up to ₹100, orders from ₹299) | Filters in a sideways list, menus by section, pizza sizes and toppings, one restaurant per cart, bill maths, live tracking that changes every 3 seconds |
| SkyWays | Any route between 8 airports; flights are the same for a route and date | Airport pickers, date strip, traveller rules, sorting and filtering, fares, a 120-seat map with taken seats, payment, PNR |

## Practice screens

| Screen | What to practise |
| --- | --- |
| Login | Validation, show/hide password, remember me (kept between launches), lockout after 3 wrong tries |
| Forms | Text, email, number-pad and multiline inputs, radio group, checkbox, switch, slider, native date picker, dropdown sheet, per-field errors, summary |
| Lists | 200 rows loaded 20 at a time, pull to refresh, search, swipe left to delete (or the ✕ button), empty state |
| Gestures | Tap, double tap, long press, drag and drop, swipe carousel |
| Waits | Element after a random 2–5 s, spinner then content, button enabled after 4 s, changing status text, progress bar, a toast that disappears |
| Dialogs | Native alert, confirm and prompt (iOS); in-app modal and bottom sheet |
| System | Camera, location and notification permission prompts; a local notification that opens the app when tapped; Face ID / fingerprint; deep link `practiceqa://system?code=…`; background and resume; clipboard; share sheet |
| Webview | A web form inside the app: switch to the `WEBVIEW` context, then back to `NATIVE_APP` |
| Locator traps | An ID that changes on every tap, no ID, duplicate text, an overlay, a sideways scroller, an element far below |

Practice credentials: **student / Password123** (the same as the website's login form).

## Run it

```bash
npm install
npx expo start          # then press a (Android emulator), i (iOS simulator) or w (web)
```

Checks: `npm run typecheck` and `npm run lint`.

## Builds for automation

Appium and Maestro need an installed build. Expo's cloud builds make them without Android Studio or Xcode:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile practice --platform android   # an .apk for emulators and devices
npx eas-cli@latest build --profile practice --platform ios       # a simulator .app (zipped)
```

Or build the Android app on your own machine (JDK 17 and the Android SDK; tested on an Android 16 emulator):

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease            # android/app/build/outputs/apk/release/app-release.apk
adb install -r app/build/outputs/apk/release/app-release.apk
maestro test ../.maestro/                          # all five flows pass on Android 16
```

App ID on both platforms: `com.practiceqaautomation.mobile`.

## Locating elements

Every interactive element has a `testID` in kebab-case, like the website's `data-testid`s
(`login-username`, `login-submit`, `form-role-sdet`, `list-item-12`, `delayed-element`…).

| Tool | Android | iOS |
| --- | --- | --- |
| Appium (Java) | `By.id("login-username")` (with the capability below) | `AppiumBy.accessibilityId("login-username")` |
| Appium (Python) | `AppiumBy.ID, "login-username"` (with the capability below) | `AppiumBy.ACCESSIBILITY_ID, "login-username"` |
| Maestro | `id: login-username` | `id: login-username` |

**Appium on Android:** the UiAutomator2 driver adds the app's package to every `id`
(`com.practiceqaautomation.mobile:id/login-username`), which React Native IDs don't have. Turn that off:

```json
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:app": "/path/to/PracticeQA-Mobile.apk",
  "appium:disableIdLocatorAutocompletion": true
}
```

Without it, `By.id` finds nothing. These work either way: `AppiumBy.androidUIAutomator("new UiSelector().resourceId(\"login-username\")")`
and `//*[@resource-id="login-username"]`. Android's accessibility id is the element's label (`~Open Nova Shop`), not its
`testID`. For the webview, start Appium with `--allow-insecure uiautomator2:chromedriver_autodownload` and set
`appium:chromedriverAutodownload` to `true`; the context is `WEBVIEW_com.practiceqaautomation.mobile`.

Checked with Appium 3.9 and UiAutomator2 on Android 16: `By.id`, the Login flow, scoping inside a row, accessibility id
and switching into the webview and back. The iOS column is not tested yet.

On Android the `resource-id` is exactly the `testID`, with no package prefix (`login-username`, not
`com.practiceqaautomation.mobile:id/login-username`). Rows and cards that tests search inside keep their children
in the Android tree (`collapsable={false}`), so "the Remove button inside Bob's row" works there too.

## System features on simulators and emulators

- Permissions: grant or deny from the dialog, or up front (Appium `autoGrantPermissions`, Maestro `launchApp: permissions`).
- Location: set it from the test (Appium `setGeoLocation`) and tap **Get my location**.
- Biometrics: iOS simulator `mobile: enrollBiometric` and `mobile: sendBiometricMatch`; Android emulator `adb -e emu finger touch 1`.
- Notification: tap **Notify me in 5 seconds**, background the app, open the notification shade and tap it. The app opens on the System screen.

The camera, location and Face ID prompts explain that nothing is stored or sent.

Android notes:

- Notifications report `denied` until the app has asked once (Android 13 and later); camera and location report `undetermined`.
- Maestro's `launchApp` grants every permission unless you say otherwise. Use `permissions: { all: unset }` to see the real prompts.
- Many elements are below the fold. Maestro and Appium don't scroll for you: use `scrollUntilVisible` (or a UiScrollable) first, and hide the keyboard before tapping a button under it.

## Clean state between tests

- Deep link: `practiceqa://reset` clears what the app saved (including every app's cart, orders, balances and bookings) and opens the home screen.
- Or tap **Reset app data** on the home screen.

## Maestro samples

`.maestro/` has five flows: login, waits, locator traps, a Nova Shop purchase and the System screen.

```bash
maestro test .maestro/
```
