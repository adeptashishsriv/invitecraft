# Deployment to GitHub Pages

## First time

1. Create an empty repository on GitHub, for example `invitecraft`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Optional: under **Settings → Secrets and variables → Actions → Variables**, add `CONTACT_EMAIL` to show an address on the contact page. It will be public.
   For Google sign-in, also add the two variables from [Accounts](ACCOUNTS.md).
4. Push the project:

   ```bash
   git init -b main
   git add .
   git commit -m "Toran Cards"
   git remote add origin https://github.com/USERNAME/invitecraft.git
   git push -u origin main
   ```

5. Watch the **Actions** tab. When the run finishes, the site is at `https://USERNAME.github.io/invitecraft/`.

Every later push to `main` runs linting, type checks, unit tests, browser tests and the build, and then deploys. Pull requests run the tests only.

## The domain torancards.com

1. In the repository, open **Settings → Pages**. Under **Custom domain**, enter `torancards.com` and press **Save**.
2. Where you bought the domain, open its DNS settings. Remove any parking records, then add:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `USERNAME.github.io` |

   At Cloudflare, set these records to **DNS only** (grey cloud).
3. Wait until GitHub shows a successful DNS check. This can take from minutes to 24 hours. Then select **Enforce HTTPS**.
4. **Run the workflow again:** Actions → Test and deploy → Run workflow. The site was built for the `/REPOSITORY/` folder and has to be rebuilt for the root of the domain. Until then, the page loads without its styles.
5. If accounts are switched on, add `torancards.com` and `www.torancards.com` in Firebase under **Authentication → Settings → Authorized domains**.

The old `github.io` address then forwards to the new one. Browsers keep saved designs per address, so designs saved without an account do not move by themselves. Export them first from My Designs.

No `CNAME` file is needed, because the site is published by a workflow. Source: [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## The base path

The workflow asks GitHub for the site's address and passes it to the build, so the repository name never has to be typed into the code. The same workflow works for a project site, a `USERNAME.github.io` site and a custom domain.

To try a project-site build on your own computer:

```bash
VITE_BASE=/invitecraft npm run build
VITE_BASE=/invitecraft npm run preview
```

On Windows PowerShell, set the variable first: `$env:VITE_BASE = "/invitecraft"`.

| Variable | Purpose |
| --- | --- |
| `VITE_BASE` | Folder the site lives in. Default `/` |
| `VITE_SITE_URL` | Full address, for canonical links and the sitemap |
| `VITE_CONTACT_EMAIL` | Address on the contact page |
| `VITE_GA_MEASUREMENT_ID` | Switch on Google Analytics and its consent banner. See below |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID` | Switch on accounts. See [Accounts](ACCOUNTS.md) |
| `VITE_SHARE_URL` | Address of the share service, so that chat apps show each card. See [Pictures in share links](SHARE_LINKS.md) |

## Search engines

Submit `https://torancards.com/sitemap.xml` in Google Search Console. `robots.txt` works because the site is at the root of its own domain. On a `github.io` project address it would have no effect.

## Google Analytics

Analytics is off until you give the site a measurement ID. With one, visitors see an Accept / Reject banner, and nothing is requested from Google until they accept. The privacy policy describes it automatically.

1. At [analytics.google.com](https://analytics.google.com), create a property and a **Web** data stream for `https://www.torancards.com`.
2. In the stream, **switch off Enhanced measurement**. The site reports page views itself. Left on, pages are counted twice.
3. Copy the measurement ID (`G-…`). It is public.
4. In the repository, open **Settings → Secrets and variables → Actions → Variables** and add `GA_MEASUREMENT_ID`.
5. Run the workflow again: Actions → Test and deploy → Run workflow.

Search words and design numbers are removed from the addresses that are sent. Campaign tags such as `?utm_source=whatsapp` are kept. The code is in `src/features/analytics`.

## Commercial use

GitHub Pages is free, but [its rules](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) do not allow it as hosting for an online business, a shop, or a site whose main purpose is commercial transactions or commercial software as a service. The free preview is a reasonable fit. **Before you sell premium plans, move the site**, for example to Cloudflare Workers static assets or Cloudflare Pages. The `dist` folder works on any static host without changes.

GitHub also applies a soft limit of 100 GB of traffic a month and a maximum site size of 1 GB. This build is about 17 MB.

## If something goes wrong

| Problem | Cause and fix |
| --- | --- |
| `configure-pages` fails | Pages is not enabled. Repeat step 2. |
| The page is blank and files return 404 | The site was built with another base path. Use the workflow, or set `VITE_BASE`. |
| A browser test fails | Download `playwright-report` from the failed run. |
