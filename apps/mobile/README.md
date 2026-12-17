# Kade Mobile

Expo SDK 58 / React Native app for iOS and Android. It is intentionally
separate from the Vite web app at the repository root, so web routing and build
configuration remain unchanged.

```bash
npm install
npm start
npm run android
npm run ios
npm run web
npm run typecheck
```

Run these from `apps/mobile`, or use the matching `mobile:*` scripts from the
repository root.

The current example uses:

- Expo Router tabs for native navigation
- native React Native screens
- `"use dom"` for the daily goal UI in `components/dom/DailyGoalRing.dom.tsx`
- typed, top-level serializable props and an async native callback
- Expo Haptics for feedback after logging focus minutes
