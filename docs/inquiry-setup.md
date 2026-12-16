# Private inquiry integration

Status: prepared and tested with mocked delivery; no mail account, sender, API key, public endpoint or live delivery has been configured. No emails were sent during testing.

The static Astro site remains deployable to Hostinger. Its form posts to a separate Cloudflare Worker, which delivers a text email through Resend. All mail configuration belongs on the backend. The owner’s recipient is retained only in the ignored backend `.dev.vars` file; it is not in site source, HTML, JavaScript, public configuration or documentation.

## Enable after service setup

1. Create a Resend account and verify an owned sender domain. Choose a sender address on that verified domain.
2. From `apps/inquiry-worker`, set `RESEND_API_KEY`, `INQUIRY_TO` and `INQUIRY_FROM` with `npx wrangler secret put <NAME>`. Enter their values privately when prompted. Do not use `PUBLIC_` names for secrets and do not commit values.
3. Set `ALLOWED_ORIGINS` in `wrangler.jsonc` to exact site/staging origins. Use a rate-limit namespace ID unique to this integration in the target Cloudflare account. The current binding is 10 attempts per 60 seconds per Cloudflare location; it is an abuse guard, not an exact global quota.
4. Configure a Worker custom domain or appropriate same-origin route ending in `/api/inquire`. Configure staging first. `workers_dev` is deliberately disabled in the prepared configuration.
5. Set only `PUBLIC_INQUIRY_ENDPOINT=https://<configured-inquiry-host>/api/inquire` for the Astro build when using a different host. For a same-origin Worker route, leave it empty. Rebuild the site after changing the public endpoint. No address or API key belongs in the Astro environment.
6. Verify real accepted/rejected/outage requests, recipient inbox delivery, reply-to behavior, provider records, sender authentication and the final privacy policy on staging. Provider API acceptance does not prove inbox arrival. Preserve the plan’s production release gate.

A no-JavaScript visitor uses an ordinary POST and receives a small HTML result page with a return link. JavaScript submissions stay on the form; duplicate clicks are blocked while sending. Failures retain the fields and do not claim success. Changing fields creates a new idempotency key; retrying the unchanged message keeps its existing key.

The handler enforces allowed origins, request method/type/body limits, field validation, header-injection rejection, a honeypot, platform rate limiting, transport timeouts and provider error handling. It ignores client-supplied recipient/sender fields. Requests and provider errors are not logged by application code. There is no separate lead database or automatic retry queue. Completed messages rely on the configured provider/inbox; final retention and operational review remain part of the development plan.

## Local verification

```sh
npm run test:inquiry
npx wrangler deploy --dry-run --config apps/inquiry-worker/wrangler.jsonc --outdir /tmp/khalidopia-inquiry-bundle
```

The Astro development server handles `/api/inquire` with a safe 503 response: it never sends live mail. For backend development, use `npx wrangler dev` from `apps/inquiry-worker` after privately configuring `.dev.vars`, and point `PUBLIC_INQUIRY_ENDPOINT` at that local endpoint only when deliberate delivery testing is wanted.

Implementation references: [Resend send API](https://resend.com/docs/api-reference/emails/send-email) and [Cloudflare rate-limit bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).
