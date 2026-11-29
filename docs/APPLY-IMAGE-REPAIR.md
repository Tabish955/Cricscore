# Website image repair — manual replacement only

Reconstructed from the preserved repair notes against Cricscore commit 43d4f02.
This is a rebuilt ZIP, not a byte-identical recovery of the lost archive.

1. Back up your local website folder before replacement.
2. Extract the ZIP to a temporary folder.
3. Copy the included src, tests and docs folders into D:\CricScore\Cricscore,
   merging folders and replacing only matching files. Do not delete other files.
4. In that website folder run npm ci, npm run typecheck, npm test and npm run build.
5. Review your website changes before committing or deploying yourself.

No patch, installer or automatic website edits are needed. This archive contains
only changed files, not a complete website. No assistant push was performed.

Repairs: verified player portraits independent of career coverage; same-origin
portrait proxy; flag forwarding; source-bound badge loaded state; flag proxy
fallback; exact provider/match/team ID asset reconciliation after navigation.
The proxy accepts only supported HTTPS image hosts, rejects redirects and caps
streamed bodies at 200 KiB. No guessed player photos, flags or crests are added.
Unavailable provider images remain unavailable; universal coverage is not promised.

Validation of this reconstruction: 209 tests in 24 files passed, TypeScript
passed, and Next production build passed. Live deployment/browser verification
has not been performed. Existing nested paragraph warnings are unrelated.
