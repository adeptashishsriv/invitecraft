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
   git commit -m "InviteCraft"
   git remote add origin https://github.com/USERNAME/invitecraft.git
   git push -u origin main
   ```

5. Watch the **Actions** tab. When the run finishes, the site is at `https://USERNAME.github.io/invitecraft/`.

Every later push to `main` runs linting, type checks, unit tests, browser tests and the build, and then deploys. Pull requests run the tests only.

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
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID` | Switch on accounts. See [Accounts](ACCOUNTS.md) |

## Search engines

Submit `https://USERNAME.github.io/invitecraft/sitemap.xml` in Google Search Console. Crawlers read `robots.txt` only at the root of a domain, so on a project site the file in this build has no effect. That does no harm: without one, everything may be crawled. With a custom domain it works normally.

## Commercial use

GitHub Pages is free, but [its rules](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) do not allow it as hosting for an online business, a shop, or a site whose main purpose is commercial transactions or commercial software as a service. The free preview is a reasonable fit. **Before you sell premium plans, move the site**, for example to Cloudflare Workers static assets or Cloudflare Pages. The `dist` folder works on any static host without changes.

GitHub also applies a soft limit of 100 GB of traffic a month and a maximum site size of 1 GB. This build is about 17 MB.

## If something goes wrong

| Problem | Cause and fix |
| --- | --- |
| `configure-pages` fails | Pages is not enabled. Repeat step 2. |
| The page is blank and files return 404 | The site was built with another base path. Use the workflow, or set `VITE_BASE`. |
| A browser test fails | Download `playwright-report` from the failed run. |
