# Fill: go-live plan

Status on 2026-12-19: the web app is a prototype built around a sample careers page and one sample profile (Priya). The extension fills real pages from a profile typed into its popup. Supabase project `fill` (`wawbhgynujxjtvynsrjk`, aswinxenon.29@gmail.com) holds sign-in and the `suggest` edge function, which calls NVIDIA `nvidia/nemotron-3.5-lightning-30b-a3b`.

Live means a stranger can install the extension from the Chrome Web Store, sign in with Google, build a profile from their own data, and get reviewed answers on real application forms. Fill never submits.

Each phase has a finish line. Do them in order. Phases 3 and 4 can run in parallel once phase 2 is done.

## Phase 0: Unblock sign-in (owner, about 10 minutes)

1. In Google Cloud project `fill-518208`, set the web client's redirect URI to `https://wawbhgynujxjtvynsrjk.supabase.co/auth/v1/callback`.
2. In Supabase, turn on Authentication → Providers → Google and paste the client ID and secret.
3. Sign in on the live site and in the unpacked extension (ID `lnkpkicghlkjecbnkbdnllaalmdlofoo`). Run `suggest` once from each.

**Done when** both sign-ins work and one real AI answer comes back without errors. That first answer also confirms that Nemotron's reply parses as JSON.

## Phase 1: Real data instead of the sample profile

The prototype shows Priya to everyone. A live user needs their own profile, stored per account.

1. **Database.** Add migrations under `supabase/migrations/`:
   - `profiles`: `user_id`, `name`, `email`, `updated_at`.
   - `facts`: `id`, `user_id`, `key`, `value`, `source`, `confidence` (`sure` or `check`), `learned`, `scope`, `updated_at`.
   - Turn on row-level security on both tables, so each user can read and write only their own rows.
2. **Profile sources for v1.** Use only sources that need no Google security review:
   - Google account: name, email and photo, which come with sign-in.
   - Résumé upload: a PDF goes to private Storage, and a new `extract` edge function asks the model for facts with sources.
   - GitHub: public API by username, for repositories and languages.
   - Manual edits on the Profile screen.
3. **Later sources.** Reading Gmail, Drive or Contacts needs restricted or sensitive scopes, which means Google verification and a paid CASA security assessment. Remove those rows from the Building screen until that is done, or label them "soon".
4. **Learned facts move to the account.** Write them from `experience-fact.js` to `facts` instead of only `localStorage`. Keep local storage as an offline cache.
5. **Account deletion.** Add "Delete my data" to Profile. It removes profile rows, facts and uploaded files.

**Done when** a new Google account sees an empty profile, can upload a résumé, sees extracted facts with sources, and the same facts appear in the extension.

## Phase 2: The extension is the product

1. **Sync the profile.** The popup reads facts from Supabase after sign-in and drops the hand-typed profile form, keeping a manual edit as a fallback.
2. **Field coverage.** Handle selects, radio groups, checkboxes, dates and file inputs, not only text. Fill the résumé file input from Storage on supported sites.
3. **Site adapters.** Add adapters for Google Forms (exists today), Greenhouse, Lever, Workday and Ashby. Add the generic label matcher as a fallback.
4. **Review on the page.** Bring the web prototype's review card to the page through a content script or the Chrome side panel: value, source, how sure, Fill, and Change in plain words. Use `suggest` with `note` for rewrites.
5. **Keep the high-stakes rule.** Salary, notice period, sponsorship, backlogs, relocation and declarations stay empty until the user confirms them on each application. Enforce it in the extension and in `suggest`. Implement contradiction checks as described in the review-by-consequence plan.
6. **Never submit.** Add a test that fails if any code path clicks or dispatches a submit.

**Done when** the five target sites fill end to end in a test account, and high-stakes fields stay empty.

## Phase 3: AI hardening

1. **Usage limits.** Add a `usage` table and a per-user daily cap in `suggest`, for example 200 calls a day. Return a clear "Limit reached" message.
2. **Free tier risk.** NVIDIA's hosted catalog is meant for prototyping, with rate limits and trial terms. Before launch, check its terms for production traffic. Keep `NVIDIA_MODEL` and the base URL as secrets, so you can switch to a paid provider that works the same way without a code change.
3. **Pin and watch the model.** NVIDIA retires models without warning: `meta/llama-3.3-70b-instruct` already returns 410. Add a nightly ping, and fall back to a second model on 404 or 410.
4. **Evaluation set.** Keep 30 to 50 sample questions with expected answers in `tests/`. Run them before changing the model or prompt, checking for invented facts and broken JSON.
5. **Timeouts and errors.** Set a 15-second timeout on the NVIDIA call and retry once on a 5xx error. The app and extension already fall back to the rule-based answer when `suggest` fails.
6. **Lock down CORS.** Replace `Access-Control-Allow-Origin: *` with the live site's origin and `chrome-extension://<store ID>`.

## Phase 4: Web app becomes landing, onboarding and profile

1. **Real home page.** Explain the product, link to the Chrome Web Store, and add sign-in.
2. **Retire the demo flow.** Move the sample careers page behind `/demo`, so it's still available for videos, and remove the test links above the form.
3. **Fix the dead controls found in testing.** "Upload instead" (`href="#"`) should open the résumé upload. Profile ✕ should close. Profile should list every fact it counts: the header says 23 but only 9 are shown.
4. **Custom domain.** Put the site on Cloudflare, then update the Supabase site URL and redirect URLs, the Google consent screen domains, and CORS.
5. **Legal pages.** Add a privacy policy and terms on the domain. Google's consent screen and the Chrome Web Store both require them.

## Phase 5: Store listing and Google verification

1. **Google consent screen.** Switch the app from Testing to In production. With only `openid email profile`, this needs brand verification: home page, privacy policy and authorized domain. It does not need a security assessment.
2. **Chrome Web Store.**
   - Register a developer account ($5 one-time).
   - Write the listing: description, screenshots, a 1280×800 promo image and a single-purpose statement.
   - Justify each permission: `activeTab` and `scripting` to fill the current page, `identity` for Google sign-in, `storage` for the session.
   - Fill in the privacy disclosure form. Data handled: name, email, résumé facts. Fill does not sell data or use it for unrelated purposes.
3. **Extension ID.** The store assigns its own ID. Add `https://<store ID>.chromiumapp.org/**` to Supabase redirect URLs and the CORS allowlist. The development key in `.keys/` stays local and must never be committed.

## Phase 6: Operations

1. **Supabase plan.** Free projects pause after a week without activity and have no daily backups. Move to Pro ($25 a month) before launch.
2. **Errors.** Add Sentry to the web app, the extension and the edge functions. Scrub form values from events.
3. **Uptime.** Add a ping to the site and to `suggest` (`{"ping":true}`).
4. **CI.** On each push, run `tests/check-experience-store.cjs`, `tests/fill-browser.mjs` and the evaluation set. Deploy the site with `cf deploy app` and the functions with `supabase functions deploy` only from the main branch.
5. **Data protection (India DPDP Act).** Collect only what's needed, ask for consent at sign-in, let users delete their data (phase 1), keep résumés only until the user deletes them, and name a contact for grievances.

## Phase 7: Beta, then launch

1. Run a closed beta with 20 to 50 students for two weeks, using an unlisted store link. Watch fill accuracy, corrections per form and AI errors.
2. Fix the top issues, then publish publicly. Set up a feedback channel and track weekly active users.

## What exists today

| Piece | State |
|---|---|
| Live site | `https://fill.aswinxenon-29.workers.dev`, prototype, points at the new Supabase project |
| Google sign-in | Wired in the app (PKCE) and the extension (background worker); blocked on phase 0 |
| `suggest` function | Deployed; signed-in users only; holds high-stakes fields; drafts and rewrites open answers |
| App and AI | When signed in, the open-ended answer is drafted by AI, and Change rewrites use AI. Signed out, the original demo is unchanged |
| Extension and AI | After sign-in, questions the rules skip are answered by AI and outlined amber |
| Tests | Storage check plus 8 browser groups pass; AI paths checked with a stubbed reply only |
