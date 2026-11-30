import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Privacy' }
export default function PrivacyPage() {
  return <article className="mx-auto max-w-2xl space-y-6 text-sm leading-7 text-slate-600">
    <h1 className="font-display text-5xl font-bold text-pine-950">Privacy</h1>
    <p>Cricline does not offer accounts or include advertising, session recording or analytics SDKs.</p>
    <h2 className="text-lg font-bold text-pine-950">On your device</h2>
    <p>Favorites, cached team assets, demo mode and display preferences use browser storage. They remain until you remove them or clear this site’s browser data. They are not synchronized to an account.</p>
    <h2 className="text-lg font-bold text-pine-950">Requests and service logs</h2>
    <p>Your browser sends requests to our hosting service. Our servers contact cricket data and image services to fulfill them. Hosting providers may process IP addresses, request metadata and operational logs. Requests to external links are governed by those sites’ policies. Do not submit confidential information in search queries.</p>
    <p>Hosting log retention is controlled by the deployment owner and hosting plan; this app does not set or promise a retention period. The owner must review those settings before a broader launch.</p>
    <h2 className="text-lg font-bold text-pine-950">Questions</h2>
    <p>Contact the maintainer through the <a className="font-semibold text-brass underline" href="https://github.com/Tabish955/Cricscore">project repository</a>. Never post private information in a public issue.</p>
  </article>
}
