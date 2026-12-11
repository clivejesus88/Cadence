import { useEffect } from 'react';

const POLICY_URLS = {
  privacy: 'https://kadestudy.cc/privacy',
  terms: 'https://kadestudy.cc/terms',
} as const;

function PolicyRedirect({ page }: { page: keyof typeof POLICY_URLS }) {
  const url = POLICY_URLS[page];
  const title = page === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions';

  useEffect(() => {
    window.location.replace(url);
  }, [url]);

  return (
    <main className="flex h-full w-full flex-col items-center justify-center gap-3 bg-ink-950 px-6 text-center">
      <p className="text-sm text-neutral-300">Opening Kade&apos;s current {title.toLowerCase()}...</p>
      <a href={url} className="text-sm text-ember-400 underline underline-offset-2">
        Continue to the {title}
      </a>
    </main>
  );
}

export function PrivacyPolicy() {
  return <PolicyRedirect page="privacy" />;
}

export function TermsOfService() {
  return <PolicyRedirect page="terms" />;
}
