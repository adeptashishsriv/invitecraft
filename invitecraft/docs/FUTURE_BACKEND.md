# Future backend: Cloudflare and Cashfree

Accounts and saved designs now run on Firebase (see [Accounts](ACCOUNTS.md)). Nothing on this page is needed for them. This is the plan for real payments, checked against the official documentation in December 2026.

## Why a backend is required

Anything on a static site can be read by its visitors. Today's Premium labels are a preview and protect nothing. Real protection means that premium template JSON leaves the public build and comes from a Worker only after a verified purchase.

GitHub Pages also does not allow hosting that mainly serves commercial transactions. Move the site before selling plans. See [Deployment](DEPLOYMENT.md#commercial-use).

## Where it plugs in

| Today | Later | File |
| --- | --- | --- |
| `MockPaymentProvider` | `CashfreePaymentProvider` that calls your Worker | `src/services/paymentService.ts` |
| `demoEntitlements` | Entitlements fetched from the Worker | `src/services/paymentService.ts` |
| `loadTemplateDocument()` | Fetches premium templates from the Worker | `src/services/templateService.ts` |

`EntitlementService.check()` answers immediately. Fetch entitlements once at sign-in and answer from memory.

## Who is paying?

The browser sends the Firebase ID token of the signed-in person with each request. The Worker verifies it before it creates an order: check the RS256 signature against [Google's public keys](https://firebase.google.com/docs/auth/admin/verify-id-tokens), that `aud` is your Firebase project id, that `iss` is `https://securetoken.google.com/PROJECT_ID`, and that it has not expired. The `sub` claim is the user id. No second sign-in is needed.

## Payment flow

```
Browser                       Worker                          Cashfree
  │ POST /orders {planId}  ──►  │ look up the price in D1        │
  │                             │ create order (secret key) ───► │
  │ ◄── payment session id ──── │ ◄───────────────────────────── │
  │ Cashfree checkout ───────────────────────────────────────►   │
  │                             │ ◄──────────── signed webhook ─ │
  │                             │ verify signature               │
  │                             │ ask Cashfree for order status ►│
  │                             │ PAID: write entitlement        │
  │ GET /orders/:id ─────────►  │                                │
  │ ◄── verified, entitlement   │                                │
```

Rules that matter:

1. **The browser sends a plan id, never an amount.** The Worker sets the price.
2. **A return to the success page proves nothing.** Only the Worker's own check with Cashfree does.
3. **Verify every webhook against the raw body** before parsing it.
4. **Expect duplicates.** Make `order_id` unique in the entitlements table.
5. **Cashfree sends no webhook when an order expires.** Check old pending orders on a schedule.

`processWebhook()` is part of the shared `PaymentProvider` contract, but only the Worker can implement it. The browser version should always refuse, as the mock does.

### Webhook check in a Worker

Cashfree signs `timestamp + rawBody` with HMAC-SHA256 and sends the result as Base64.

```ts
async function isFromCashfree(request: Request, rawBody: string, secret: string) {
  const timestamp = request.headers.get('x-webhook-timestamp') ?? '';
  const signature = request.headers.get('x-webhook-signature') ?? '';
  const bytes = (s: string) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  let sent: Uint8Array<ArrayBuffer>;
  try {
    sent = Uint8Array.from(atob(signature), (c) => c.charCodeAt(0));
  } catch {
    return false;
  }
  // verify() compares in constant time.
  return crypto.subtle.verify('HMAC', key, sent, bytes(timestamp + rawBody));
}
```

Also reject old timestamps. Keep the keys out of the repository: `wrangler secret put CASHFREE_CLIENT_SECRET`. Build against the Cashfree sandbox first.

## Data model (D1)

```sql
-- user_id is the Firebase user id. Accounts themselves stay in Firebase.
CREATE TABLE plans (id TEXT PRIMARY KEY, amount_paise INTEGER NOT NULL, period TEXT);
CREATE TABLE orders (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, plan_id TEXT NOT NULL REFERENCES plans(id),
  template_id TEXT, amount_paise INTEGER NOT NULL, status TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE payments (
  id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), status TEXT NOT NULL, received_at INTEGER NOT NULL);
CREATE TABLE entitlements (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, order_id TEXT UNIQUE NOT NULL REFERENCES orders(id),
  scope TEXT NOT NULL, expires_at INTEGER);
```

R2 would hold the premium templates, served through the Worker after an entitlement check.

## Free-tier limits

| Service | Free allowance |
| --- | --- |
| Workers | 100,000 requests a day, 10 ms CPU time and 50 subrequests per request, 128 MB memory |
| D1 | 5 million rows read and 100,000 rows written a day, 5 GB in total |
| R2 | 10 GB stored, 1 million writes (class A) and 10 million reads (class B) a month, no egress fee |

Waiting for Cashfree does not count as CPU time, so an order fits easily. Rendering PDFs would not, which is one more reason to keep exports in the browser. Limits change, so check them again before launch.

## Sources

- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cashfree webhook signatures](https://www.cashfree.com/docs/api-reference/payments/latest/webhooks/signature-verification), [Cashfree webhook overview](https://www.cashfree.com/docs/payments/online/webhooks/overview)
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
