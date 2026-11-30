import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Terms' }
export default function TermsPage() {
  return <article className="mx-auto max-w-2xl space-y-6 text-sm leading-7 text-slate-600">
    <h1 className="font-display text-5xl font-bold text-pine-950">Terms</h1>
    <p>Cricline is an educational, noncommercial cricket information project. Commercial use is prohibited.</p>
    <p>Scores, schedules and player information can be delayed, incomplete or unavailable. Coverage varies by match and provider. Do not rely on this service for betting, financial decisions or official records.</p>
    <p>Cricket data, photographs, team names and marks belong to their respective owners. No affiliation, endorsement or ownership is claimed. Public availability does not grant reuse rights.</p>
    <p>Do not abuse the service, bypass access controls or flood the upstream services. Availability is not guaranteed.</p>
    <p>Questions or rights concerns: contact the maintainer through the <a className="font-semibold text-brass underline" href="https://github.com/Tabish955/Cricscore">project repository</a>. These terms and the privacy notice require owner review before a broader launch.</p>
  </article>
}
