const PUSH_PROVIDER_HOSTS = new Set([
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
  "push.services.mozilla.com",
  "web.push.apple.com",
]);

const WINDOWS_PUSH_HOST = /^[a-z0-9-]+\.notify\.windows\.com$/;

export function isAllowedPushEndpoint(endpoint: string): boolean {
  if (!endpoint || endpoint.length > 2048) return false;

  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash) {
      return false;
    }

    const hostname = url.hostname.toLowerCase();
    return PUSH_PROVIDER_HOSTS.has(hostname) || WINDOWS_PUSH_HOST.test(hostname);
  } catch {
    return false;
  }
}
