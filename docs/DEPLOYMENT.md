# Deployment: Vercel + GitHub + domain

Repo: `github.com/octernix-studios/ariseoriginal`

## 1. Import the project into Vercel (one-time)

1. Go to **vercel.com/new** and sign in with GitHub.
2. If `octernix-studios` isn't listed, click **Adjust GitHub App Permissions** and give the Vercel app access to the `ariseoriginal` repo.
3. Import `octernix-studios/ariseoriginal`.
   - Framework preset: **Next.js** (auto-detected)
   - Root directory: `./`
   - Build / install / output settings: leave the defaults
4. **Environment Variables** (can also be added later in Settings → Environment Variables):

   | Name                   | Production                   | Preview                  |
   | ---------------------- | ---------------------------- | ------------------------ |
   | `NEXT_PUBLIC_SITE_URL` | `https://ariseoriginal.com`  | leave unset (see note)   |
   | `RESEND_API_KEY`       | optional                     | optional                 |
   | `RESEND_AUDIENCE_ID`   | optional                     | optional                 |

   > If `NEXT_PUBLIC_SITE_URL` isn't set, the code falls back to `https://ariseoriginal.com`, so canonical/OG URLs always point at the real domain. Vercel automatically adds `X-Robots-Tag: noindex` to preview deployments, so previews won't get indexed.

5. Click **Deploy**.

## 2. Branch → environment setup

Vercel → Project → **Settings → Environments** (older dashboards call this **Settings → Git**):

- **Production branch:** `main`. Every push or merge to `main` deploys to production.
- **Preview:** every other branch, including `develop`, gets its own preview deployment automatically.

Give `develop` a stable preview URL:

1. Settings → **Domains** → **Add**.
2. Enter e.g. `develop.ariseoriginal.com` (or `arise-develop.vercel.app` if the domain isn't connected yet).
3. Under **Git Branch**, choose `develop`.

Now `develop` always has the same preview URL.

### Day-to-day workflow

```bash
git checkout develop
# …make changes…
npm run build                # make sure it builds
git push                     # → preview deploy at the develop URL
# check the preview, then promote:
git checkout main && git merge develop && git push   # → production
```

(Or open a PR `develop` → `main` on GitHub. Vercel adds a preview link to the PR.)

**Recommended:** in GitHub → Settings → Branches, protect `main` (require a PR and the Vercel status check to pass).

## 3. Connect the domain (once registered)

1. Vercel → Project → **Settings → Domains** → **Add** → `ariseoriginal.com`.
2. Vercel will offer to add `www.ariseoriginal.com` too. Accept, and set **www → redirect to apex** (or the other way round; pick one canonical host).
3. Vercel then shows the DNS records needed. At the domain registrar's DNS panel, add one of these:

   **Option A: keep DNS at the registrar (most common)**

   | Type  | Name / Host | Value                                          |
   | ----- | ----------- | ---------------------------------------------- |
   | A     | `@`         | `76.76.21.21`                                  |
   | CNAME | `www`       | `cname.vercel-dns.com`                         |

   > Always use the exact values Vercel shows on the Domains page. Vercel sometimes gives a project-specific CNAME/IP instead of the generic ones above.

   **Option B: move DNS to Vercel.** At the registrar, change the nameservers to `ns1.vercel-dns.com` and `ns2.vercel-dns.com`. Vercel then manages all records. (Only do this if you won't need the registrar's DNS for email etc., or you re-create those MX/TXT records in Vercel.)

4. Remove any conflicting existing records (parking-page A records, old CNAMEs on `www`).
5. Wait for propagation (usually minutes, up to 48 h). The Domains page shows **Valid Configuration** when it's done, and Vercel issues the SSL certificate automatically.
6. Make sure `NEXT_PUBLIC_SITE_URL` (Production) = `https://ariseoriginal.com`, then **Redeploy** production so metadata uses the final URL.

### Afterwards

- Add the property in **Google Search Console** (DNS TXT verification) and submit `https://ariseoriginal.com/sitemap.xml`.
- Test the share card in the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) or by pasting the link in WhatsApp.
- If you're using Resend for signups, verify the sending domain in Resend (DNS records) before sending launch emails.

## Phase 1 sign-off checklist

- [ ] `npm run build` passes locally
- [ ] Vercel production deploy from `main` is green
- [ ] Push to `develop` produces a preview deploy
- [ ] `ariseoriginal.com` and `www` resolve with valid SSL
- [ ] `/robots.txt`, `/sitemap.xml` and `/opengraph-image` load on the live domain
- [ ] A test signup shows up (Vercel Logs or Resend audience)
