-- Restrict client-managed push endpoints to known browser push providers.
-- NOT VALID keeps legacy rows in place; the dispatcher rejects and prunes them.
alter table public.push_subscriptions
  add constraint push_subscriptions_endpoint_allowlist_check
  check (
    length(endpoint) <= 2048
    and lower(endpoint) ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)(/[^[:space:]#]*)?$'
  ) not valid;
