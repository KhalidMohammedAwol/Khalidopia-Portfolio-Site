# ADR 001 — Prepared private inquiry delivery

Date: 2026-10-25. Status: preparation authorized; external service setup and production deployment pending.

The owner requested removal of their email from every public surface and delivery through a backend, then confirmed that no mail service exists yet and asked to prepare the integration. This supersedes the previous mailto fallback. The website stays static Astro on its existing hosting path. A separately deployed Cloudflare Worker can accept inquiries and call Resend with backend secrets.

Cost: no services have been provisioned or charged. Account choice, current service quotas and usage costs must be reviewed before activation. Performance: the public site adds no runtime framework or mail SDK; only submission invokes the endpoint. Maintenance: the handler uses standard Request/Response/fetch APIs and has independent tests; the deployment adds an origin allowlist, rate-limit binding and three secrets to maintain. Privacy: the recipient/API key remain backend-only; visitor details pass through the Worker and email provider, with no local storage or application request logging. Mailbox/provider retention must be accepted before launch. Migration: the frontend endpoint URL is configurable, so a future Hostinger or other server endpoint can replace the Worker without redesigning the form. There is no database or always-on service.

No provider account, domain/DNS changes, secret upload, external message or deployment is part of this preparation. See `docs/inquiry-setup.md` for remaining setup and staging verification.
