# Password reset — 2026-11-22

Built at `e5c4bec` and committed on top of it. No schema, RLS, auth-config or
`cached_translations` change was made. The audit that found the gap is
`docs/audits/2026-11-22-auth-and-cost-gating.md`.

## 1. Verdict

**A locked-out user can now recover their account end to end.** The request
page asks the provider for a recovery email through `/recover`, the link
returns to `/auth/callback?next=/auth/reset-password`, the callback exchanges
the token for a session, the reset page sets a new password with that session,
and signing in with the new password succeeds.

The repo ships a styled `lib/email-templates/password-reset.html`.
`lib/email-templates/README.md` says it has to be pasted into the dashboard by
hand, so whether the live project sends that template is a dashboard fact that
was **not** verified here, and is listed as an operator item in §7.

Evidence from the verification run (2026-11-22 04:02 UTC, audit account
`audit+signup1795316304@veritasapp.au`, id
`88cc4ab4-b637-4b31-9459-1531d22e016f`):

| step | result |
| --- | --- |
| `verifyOtp({ token_hash, type: 'recovery' })` | session created, `user.id` matches |
| `updateUser({ password })` with that session | accepted, `user.id` matches |
| `signInWithPassword({ email, password: new })` | signed in, `user.id` matches |
| `auth.audit_log_entries`, 04:02:32 UTC | `user_recovery_requested` → `login` → `user_updated_password` → `user_modified` → `login` → `logout` |

The password was generated inside the run and was never printed or stored, so
the account's state afterwards is: email confirmed
(`2026-11-22 03:12:24Z`), password rotated at `04:02:32Z`, `last_sign_in_at`
`2026-11-22 04:02:32Z`, recovery-email stamp `NULL` (see §5).

The same probe proves the **email is not a prerequisite for the flow**: the
token shape that a real mail carries is exchanged exactly as the callback
exchanges it, so what was proven is the production path minus the mailbox.

## 2. What was built

| path | role |
| --- | --- |
| `lib/auth/password.ts` | the **only** password policy: `MIN_PASSWORD_LENGTH = 6`, `MAX_PASSWORD_LENGTH = 200`, `passwordProblem()` |
| `lib/auth/recovery.ts` | outcome classification (`sent` / `rate_limited` / `failed`), probe folding, redirect construction |
| `contexts/auth-context.tsx` | `requestPasswordReset`, `updatePassword`; `signIn` now returns an outcome instead of a raw provider error |
| `components/auth/forgot-password-form.tsx` | the request form and its success state |
| `components/auth/reset-password-form.tsx` | the new-password form, session gate, success state |
| `app/auth/forgot-password/page.tsx` | route, `robots: noindex` |
| `app/auth/reset-password/page.tsx` | route, `robots: noindex` |
| `components/auth-modal.tsx` | "Forgot password?" entry point; neutral magic-link state; shared password bounds |
| `app/api/auth/signup/route.ts` | now uses the shared bounds instead of its own `6`/`200` literals |
| `locales/*/common.json` | 52 `auth.*` keys, identical in `en`, `es`, `fr`, `zh`, `zh-Hant` |

`/auth/callback` was **not** changed: it already accepted both link shapes
(`?code=` and `?token_hash=&type=`) and already restricted `next` with
`safeNextPath`, so `next=/auth/reset-password` needed no new code.

The signup route's Turnstile gate was deliberately **not** copied to the reset
request. A locked-out user has no session and may be on a shared address; the
provider already rate-limits `/recover`, and the page must not add a second
failure mode to the one flow whose user cannot get in.

## 3. Copy shown at each step (English; all five locales carry the same keys)

Request page (`/auth/forgot-password`):

- Title: **Reset your password**
- Intro: "Enter the email address for your account. If an account exists, a
  reset link will be requested."
- Button: **Request reset link** → **Requesting…**
- Accepted state: **Request received** — "If an account exists for {email}, a
  reset link was requested. We cannot confirm whether an account exists." —
  "Email is capped for the whole project at two messages an hour, so a link may
  not arrive, or may arrive late. Signing in with a password sends no email." —
  **Back to sign in**
- Rate limited: "Supabase is limiting auth emails for the whole app. Sign in
  with a password. That does not send an email."
- Fault: "The request could not be made. This says nothing about whether an
  account exists. Try again shortly."

Reset page (`/auth/reset-password`):

- No session: **This reset link cannot be used** — "The link has expired, was
  already used, or was opened in a different browser. Request a new reset link
  and open it in the same browser." — **Request a new link**
- Form: **Choose a new password** — "Set a new password for {email}. You will
  stay signed in on this device." — **New password** / **Confirm new password**
  — **Change password** — "At least 6 characters."
- Success: **Password changed** — "Your password has been changed, and you are
  signed in on this device. Use the new password next time you sign in." —
  **Continue**
- Refusals: too short "Use at least 6 characters."; too long "Use at most 200
  characters."; mismatch "The two passwords do not match."; unchanged "Choose a
  password different from the current one."; weak (HIBP, if enabled) "That
  password is too easy to guess. Choose a longer, less common one."; rate
  limited "Too many password-change attempts. Wait a moment, then try again.";
  otherwise "The password could not be changed. The link may have expired;
  request a new one."

No success state claims delivery. `tests/auth/recovery.test.ts` asserts that
neither the modal nor the forgot form contains "we sent you", and the accepted
state is phrased conditionally in every locale.

## 4. Where the reset link points

Measured with the admin `generateLink` API (sends no email):

| requested `redirectTo` | `redirect_to` the provider returned |
| --- | --- |
| `https://www.veritasapp.au/auth/callback?next=%2Fauth%2Freset-password` | same value, verbatim |
| `http://localhost:3493/auth/callback?next=%2Fauth%2Freset-password` | `https://www.veritasapp.au` (Site URL fallback) |

So production is allow-listed and receives the reset page; a dev/preview origin
that is **not** on the allow list is silently redirected to production. The
client side is already correct — `passwordResetRedirect` builds the redirect
from `window.location.origin` through `authCallbackUrl`, which rejects `"null"`,
non-http schemes and hostile `next` values — but Supabase will not honour an
origin it does not know. **Operator action:** add each preview origin to
Authentication → URL Configuration → Redirect URLs if preview-host resets are
wanted.

## 5. Enumeration

The leak the audit found was in the magic link, not the reset path:

| call | result |
| --- | --- |
| `/recover`, unknown address | `200 {}` |
| `/recover`, known address (cap exhausted) | `429 over_email_send_rate_limit`, "email rate limit exceeded" |
| `/otp`, unknown address, `create_user: false` | `422 otp_disabled` |
| `/otp`, known address | `200` |

`magicLinkOutcome` folds `otp_disabled`, "signups not allowed", "user not
found" and "no user found" into the same `sent` outcome a real account gets, so
the modal renders **Request received** with the conditional body either way.
The raw provider prose is no longer rendered. `passwordResetOutcome` folds the
same shapes; only a rate limit and a transport fault remain distinct, and the
UI branches on the outcome alone.

**Residual, provider-level, not fixable in this repo.** `/recover` checks the
project-wide email cap *after* resolving the account, so while the cap is
exhausted it answers `429` for a registered address and `200` for an unknown
one. That is a true statement about the project (the required rate-limit
message), but an API caller can read existence from it. Custom SMTP lifts the
2/hour cap and removes the state in which the two answers differ. While the cap
has room both addresses get `200 {}` and the identical **Request received**
screen; the unit tests pin that mapping (`passwordResetOutcome(null)` and the
probe shapes → `sent`, `429` → `rate_limited`).

## 6. Tests

- `tests/auth/recovery.test.ts` (20) — probe folding for both forms, rate-limit
  classification, redirect resolution (production, preview, unusable origins),
  password-policy parity with sign-up, provider refusals including HIBP, and
  the wiring assertions (the context calls `resetPasswordForEmail` through the
  shared helper; no "we sent you" copy).
- `tests/components/auth-localisation.test.ts` (30) — all 52 auth keys exist in
  all five locales, no empty values, placeholder sets match English, `zh` and
  `zh-Hant` differ, and every `t(...)` key referenced by an auth component
  exists.
- `tests/auth/reset-form.test.ts` (8) — server render: no session shows the
  honest "cannot be used" branch and no password fields; a session shows the
  form with the shared `minLength`/`maxLength`.

`npx tsc --noEmit`: 0 errors.
`npx vitest run`: **234 files / 3,414 tests passed** (baseline 231 / 3,356;
the three auth test files and their 58 tests are new).

## 7. Operator items still needed

1. **Custom SMTP.** The default sender is best-effort and capped at **2 emails
   per hour for the whole project**; that is the practical ceiling on recovery,
   and it is the only reason `/recover` can answer `429` differently for a
   registered address. This pass confirmed the cap is currently exhausted: the
   one live `/recover` call for the audit account returned
   `429 over_email_send_rate_limit`.
2. **Have I Been Pwned.** Not enabled. The reset form now recognises the
   provider's weak-password refusal and says so instead of blaming the link, so
   enabling HIBP will not produce false copy; but it is a dashboard switch, not
   a code change.
3. **Redirect allow list for preview hosts**, if preview-host recovery is
   wanted (§4).
4. **Confirm the live email template.** Paste
   `lib/email-templates/password-reset.html` into Authentication → Email
   Templates → Reset Password if it is not already there; the repo copy alone
   does not change what the sender emits. Its `{{ .ConfirmationURL }}` is the
   PKCE shape, which `/auth/callback` already handles.

No dashboard change was made and none was attempted.
