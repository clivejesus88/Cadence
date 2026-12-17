# Kade Android and Expo

The Expo app embeds the existing React application and stylesheet in one Expo
DOM component. It does not duplicate the web screens: routes, Tailwind styles,
fonts, and responsive layouts are rendered from the same `src/App.tsx` and
`src/index.css` used by Vite. Web-only PWA registration is excluded from the
DOM runtime; the root Vite app continues to use its original service worker.

## Development

```bash
cp .env.example .env
npm install
npm start
```

`npm start` starts Metro. Expo Go can display the shared UI, but cannot load the
custom native blocker module. To test app blocking, use an Android emulator or
device with USB debugging and run:

```bash
npm run android
```

This builds/installs a custom development app. It requires the Android SDK and
an available emulator/device. Use `npm run typecheck` to validate TypeScript.
The web CSS/font bundle is regenerated from the root web stylesheet before
Expo start and native run; run `npm run build:web-assets` after changing those
styles manually.

From the repository root, equivalent shortcuts are `npm run mobile`,
`npm run mobile:android`, `npm run mobile:ios`, and `npm run mobile:web`.

## Android app blocking

On the **Distraction plan** screen, users can review a prominent disclosure and
choose whether to enable Kade's Android Accessibility service in system
settings. The service:

- observes only window-state changes and uses the foreground package name to
  match the user's selected app rules;
- displays a blocking focus overlay for selected apps during an active focus
  session, or during configured schedule windows;
- does not inspect screen text, capture keystrokes, or send app-usage data;
- stores rules locally and can be disabled at any time in Android settings.

App rules require an active focus session and the existing “Stay off
distractions” preference. Schedule rules use local device time and the selected
apps. Website rules remain reminders. Android package IDs are mapped for
Instagram, TikTok, YouTube, X, Reddit, and the device's default SMS app.

This is voluntary, user-configured blocking, not an unbypassable device lock.
The user can turn off the Accessibility service, and Android/OEM lifecycle
policies may affect behavior. Expo Go is not sufficient; a custom native build
is required. For Google Play distribution, complete the AccessibilityService
declaration and disclosure/consent requirements; Kade does not declare itself
an accessibility tool. See [Google Play's AccessibilityService policy](https://support.google.com/googleplay/android-developer/answer/10964491).

## Environment

Copy this app's `.env.example` to `.env` and set `EXPO_PUBLIC_*` values for
Expo/Metro. The browser app continues to read the existing `VITE_*` variables
from the repository root `.env`; Vite maps those values into the shared
cross-platform runtime configuration.

Web Push depends on a service worker and is not provided by the embedded DOM
runtime. Android blocking is native; iOS currently renders the shared UI but
does not provide this Android Accessibility integration.
