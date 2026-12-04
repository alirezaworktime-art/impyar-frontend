# impyar-frontend — IMPYar web front end (commercial product)

## Rules (always)
- Follow the hot co skill and impyar-backend's `HOT-CO.md` (this product's profile). Answer in Persian, briefly; ask a multiple-choice
  question with a recommendation before every change or release.
- Never type, print or copy a password, key or patient data. Do not delete, move or overwrite files without permission.
- Money must never get lost: any change that touches amounts is tested with impyar-backend's finance suites (`npm test` there:
  EVERY SUITE ALL OK) before a release.
- This product only. Do not touch Yazd/alavi (`yazd-*` repos), other clinics on the server, or the live server without explicit permission.

## How to work
Branch → edit `src/` → `npm test` here → in impyar-backend next to this folder: `npm run build`, `npm test`, golden for big changes →
`npm run leak-check` in both repos → release from impyar-backend.

## Start here
`README.md`, then `docs/HANDOFF.md`.

## Deploy
The deploy plan (branches main → dev → staging → demo / production, targets, GitHub environments, secret and variable names) is the
"Deploy plan" section of impyar-backend `HOT-CO.md`; that file wins. Workflows: `.github/workflows/`. No address, port or key in this repo.

## Refactor
After the first successful deploy: first phase J of hotco-refactorer across all three repos (same branch name, combined golden and md5),
then a separate refactor session per repo. Details: impyar-backend `HOT-CO.md` (that file wins).
