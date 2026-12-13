# Contact delivery

The form submits a single request to `/api/contact`. The Node.js handler allows 26 seconds inside its 30-second execution budget. The upload gets up to 3 seconds, the shared reservation up to 3 seconds including conflicts, and one Telegram request up to 20 seconds. A disconnect cancels outstanding work. The browser allows 35 seconds including transport.

## Production limits

1. Configure the private R2 credentials and bucket used by the application. Permit conditional writes to `private/contact/`. Keep this prefix private and outside media serving and CMS restores. It contains keyed digests and timestamps. Use a distinct bucket and bot in staging.
2. Keep `CONTACT_EDGE_RATE_LIMITED` unset or set to `0` until an independent edge limit has been deployed and tested. Production uses a shared reservation for every send. Missing configuration, timeouts and failed reservations return HTTP 503 when the edge safeguard is unconfirmed.
3. For continuity during outages, enforce a shared limit ahead of the application on every POST to the contact endpoint. Cover aliases, preview hosts, platform hostnames and any direct origin. Limit each client to at most five requests per ten minutes and one per minute, using a trusted source address. Include a site-wide cap appropriate to the bot. Verify the limits across multiple instances and hostnames with Telegram delivery disabled or mocked. Block unprotected ingress.
4. Only after that verification, set `CONTACT_EDGE_RATE_LIMITED=1` in the corresponding server environment. The flag records the operator's confirmation. It cannot configure or verify a firewall rule. Keep the edge rules active continuously. If the application loses R2 access, the edge rules continue to apply, plus local caps of one request per sender and thirty requests total per minute per process. An explicit R2 quota rejection still returns HTTP 429. A fallback emits a sanitized warning. Alert on this warning, check R2 configuration and permissions, and restore shared writes promptly. Disable the flag before changing or removing the edge rules.

The Vercel deployment uses the platform-provided client address. Other hosts share a conservative sender bucket. Do not trust arbitrary forwarding headers. In local development the in-memory limiter is sufficient for isolated tests. The browser fixture disables delivery entirely.

## Verification and recovery

- The automated suite uses synthetic inputs and mocked transports. It covers malformed requests, stalled bodies, competing conditional writes, storage failure, duplicate prevention, cancellation, provider rejection and receipt validation.
- For an explicitly authorized live check, use one clearly labeled test with the intended bot and chat. Only an accepted Telegram response containing a positive message ID and the matching destination qualifies as success. Never record submitted data, credentials, provider URLs or raw provider errors.
- HTTP 408 indicates the request ended before the Telegram operation. HTTP 503 indicates an unavailable service or configuration. HTTP 429 includes a retry delay. HTTP 502 with `delivery_unconfirmed` or HTTP 504 means delivery is uncertain. Check the receiving chat before any manual retry. The server never automatically repeats a Telegram POST.
