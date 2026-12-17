import "./instrument";
import "./index.css";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { NativeBlockerProvider } from "./contexts/NativeBlockerProvider";
import { initializeAnalytics } from "./lib/analytics";
import { initPWA } from "./pwa";
import { webViewNativeBlockerActions } from "./lib/webViewNativeBlocker";

initializeAnalytics();
initPWA();

const rootEl = document.getElementById("root");
if (rootEl) {
  const app = window.ReactNativeWebView?.postMessage
    ? (
      <NativeBlockerProvider actions={webViewNativeBlockerActions}>
        <App />
      </NativeBlockerProvider>
    )
    : <App />;
  ReactDOM.createRoot(rootEl).render(app);
}