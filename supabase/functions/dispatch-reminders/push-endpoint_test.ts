import { isAllowedPushEndpoint } from "./push-endpoint.ts";

Deno.test("allows known web-push providers", () => {
  const endpoints = [
    "https://fcm.googleapis.com/fcm/send/subscription-token",
    "https://updates.push.services.mozilla.com/wpush/v2/subscription-token",
    "https://web.push.apple.com/subscription-token",
    "https://wns2-example.notify.windows.com/w/?token=subscription-token",
  ];

  for (const endpoint of endpoints) {
    if (!isAllowedPushEndpoint(endpoint)) {
      throw new Error(`Expected endpoint to be allowed: ${endpoint}`);
    }
  }
});

Deno.test("rejects untrusted or malformed push endpoints", () => {
  const endpoints = [
    "http://fcm.googleapis.com/fcm/send/token",
    "https://attacker.example/fcm/send/token",
    "https://fcm.googleapis.com.attacker.example/fcm/send/token",
    "https://user@fcm.googleapis.com/fcm/send/token",
    "https://fcm.googleapis.com:8443/fcm/send/token",
    "https://127.0.0.1/fcm/send/token",
    "not-a-url",
    `https://fcm.googleapis.com/${"a".repeat(2048)}`,
  ];

  for (const endpoint of endpoints) {
    if (isAllowedPushEndpoint(endpoint)) {
      throw new Error(`Expected endpoint to be rejected: ${endpoint}`);
    }
  }
});
