# Suraj Bhandare

Suraj Vitthal Bhandare’s Software Developer portfolio. React, TypeScript, Vite, Tailwind CSS, and tree-shaken Lucide icons. The production build renders the portfolio to HTML, then hydrates its interactive controls.

## Bug audit

| Finding in the previous implementation | Change |
| --- | --- |
| An expanded mobile menu left the page scrollable. | Lock body scroll while open and restore the previous value on dismissal, navigation, desktop resize, or unmount. |
| Achievements and Education occupy the same desktop row. The old scroll tracker always selected the last matching section. | Group equal-height anchors and honor the targeted hash within the row. Recompute on hash and viewport changes. |
| Retrying a code enquiry while the URL already ended in `#contact` could focus the form without scrolling it into view. | Explicitly scroll the contact section into view after React updates it. |
| The footer wordmark’s accessible name omitted its visible text. | Include the brand and destination in the accessible name. |
| The old form stopped at an email draft and allowed repeated activation. | Submit JSON to the same-origin handler, keep a synchronous submission lock, and reuse the idempotency key on retries. |
| The initial robots.txt request returned the HTML page. | Serve an actual text crawl policy. |

The project filter already kept its pressed state and card list in sync. The regression suite covers every filter. New layout rules wrap long endpoint paths and response JSON, constrain grid children, and anchor sections below the sticky header. The compact navigation uses an opaque surface to avoid blur compositing during scrolling.

## Run and verify

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run preview
```

`npm run test:watch` starts watch mode. `.github/workflows/ci.yml` installs the locked dependencies, checks application and test types, runs the coverage suite, and builds the shipping site on pushes and pull requests. The published packages supply the development declaration files for the test typecheck.

## Vercel deployment and contact delivery

Import the project at the directory containing `package.json`. The Vite preset builds the static portfolio in `dist`. Vercel also builds `api/contact.ts` as a Node function. A static-only host can serve the UI and direct email link. Use Vercel or another Node host for API delivery.

Configure these **server-only** variables on the deployment. For local Vite development or preview, copy `.env.example` to `.env.local` and set the same values. Restart the server after changes.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Send mail through the Resend API |
| `CONTACT_FROM_EMAIL` | Sender on your verified sending domain |
| `UPSTASH_REDIS_REST_URL` | HTTPS REST endpoint for the shared rate limiter |
| `UPSTASH_REDIS_REST_TOKEN` | Redis REST write credential |
| `SITE_URL` | Optional HTTPS production origin for canonical and OpenGraph metadata |

Successful submissions address the inbox in `profile.email`. A successful response means the email provider accepted the message. Provider credentials and production contact details stay out of test calls. Local development and preview use the same handler as Vercel. When a service is unavailable, the form retains the visitor’s text and offers direct email.

### Contact API

Production uses `CONTACT_PROVIDER=formsubmit` and `SITE_URL=https://surya-code-eta.vercel.app`. FormSubmit forwards enquiries to the fixed portfolio inbox after the owner activates the first email. Without Redis, this mode limits each visitor to five submissions per ten minutes per warm function instance. Configure both Upstash variables for a shared limit. In FormSubmit mode, repeated submissions with the same key and content share a delivery result on the same instance for ten minutes. The Resend settings above apply to the alternative Resend configuration.

`POST /api/contact` accepts JSON with `name`, `email`, `message`, and an optional empty `website` honeypot. Name and message are trimmed. The handler enforces field lengths and a 12 KiB request limit, rejects unknown fields and control characters, and sends user content as plain text. The frontend renders feedback as text. The fixed-window Redis script atomically enforces five valid submissions per client per ten minutes across function instances. Redis keys contain a digest of the client identifier and expire automatically.

| Status | Meaning |
| --- | --- |
| 200 | Provider accepted the message |
| 400 | Malformed JSON, oversized payload, invalid fields, populated honeypot, or invalid idempotency key |
| 405 | Unsupported method |
| 429 | Request limit exceeded. `Retry-After` gives the remaining seconds |
| 503 | Delivery or rate-limiting service unavailable |

The API inspector’s four endpoints are interactive reference contracts using synthetic records. The contact route is executable. Each project’s Architecture Notes identifies its documented stack and describes engineering design choices for that domain. Use the case studies for the supplied project outcomes.

## Files

| Path | Contents |
| --- | --- |
| `src/data/portfolio.ts` | Identity, social links, project records, technology groups, education, recognition, architecture notes, inspector contracts |
| `src/App.tsx` | Page composition and project-to-contact navigation |
| `src/components/` | Header, portrait hero, project cards and dialogs, API inspector, background, contact form, icon mapping |
| `src/lib/clipboard.ts` | Clipboard and selection-based fallback |
| `src/index.css` | Design tokens, responsive layouts, reduced motion and keyboard focus |
| `api/contact.ts`, `server/contact.ts`, `shared/contact.ts` | Serverless entry point, provider integrations, shared payload validation |
| `tests/`, `vitest.config.ts`, `.github/workflows/ci.yml` | Four requested suites, test runner, CI |
| `scripts/build.mjs`, `src/entry-server.tsx` | Build-time HTML rendering |
| `public/` | Portrait, résumé PDF, social preview, five original SVG covers, favicon and crawl policy |

Set a project’s optional `code` field to its verified HTTPS repository URL to display a direct source link. In its absence, “Request code” prepares a walkthrough enquiry. Replace the résumé PDF or social image when their content changes.

## Design tokens

Obsidian `#09090B`, charcoal `#111113`, off-white `#F4F4F5`, muted slate `#A1A1AA`, cyan `#74E9E4`. Sans-serif type uses Inter, Segoe UI, and system fallbacks. Monospace uses Geist Mono, Cascadia Mono, Consolas, and system fallbacks. Interface icons share a 1.5 stroke width. The social brands use inline geometric SVGs.

