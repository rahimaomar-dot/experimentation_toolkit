# Deploy on Vercel

The site is static, so Vercel only has to serve the files. There is nothing to install or build.

## First deployment

1. Sign in at [vercel.com](https://vercel.com) with the GitHub account that can see `rahimaomar-dot/experimentation_toolkit`.
2. Click **Add New...**, then **Project**.
3. Find `experimentation_toolkit` in the list and click **Import**. If it is not listed, click **Adjust GitHub App Permissions** and give Vercel access to the repository.
4. On the configuration screen:
   - **Framework Preset:** Other
   - **Root Directory:** `./` (leave as is)
   - **Build Command:** leave empty (or turn on the override and leave the field blank)
   - **Output Directory:** leave empty, or set it to `.` if Vercel asks
   - **Install Command:** leave empty
5. Click **Deploy**. After about a minute Vercel shows the live address, for example `experimentation-toolkit.vercel.app`.

## Updating the live site

Vercel watches the GitHub repository. You never upload files to Vercel by hand.

1. Change the files and push to the `main` branch on GitHub.
2. Vercel notices the push and publishes the new version within about a minute.
3. To watch it, open the project on vercel.com and click **Deployments**. The newest one shows **Building**, then **Ready**.
4. Open the site and hard-refresh (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) to skip your browser's cache.

If a deployment does not start, check **Settings**, then **Git**, and confirm the connected repository is `rahimaomar-dot/experimentation_toolkit` and the production branch is `main`. To publish again without a code change, open the latest deployment, click the three dots, and choose **Redeploy**.

To roll back, open **Deployments**, find an earlier deployment that worked, click the three dots and choose **Promote to Production**.

Pushes to other branches get their own preview address, which is useful for review before merging.

## What vercel.json does

```json
{
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    { "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] }
  ]
}
```

- `cleanUrls`: `/ab-test.html` is served at `/ab-test`. The `.html` links inside the site still work; Vercel redirects them.
- `trailingSlash: false`: `/tools/` redirects to `/tools`.
- The header lets browsers cache fonts, backgrounds and cursors for a year. If you replace an asset but keep its file name, visitors may see the old one for a while. Give the new file a new name (for example `ab-v2.webp`) and update what points to it: the HTML, or for a background the `--page-bg-*` token in `css/style.css`.

`404.html` is used automatically for any address that does not exist.

## Custom domain

In the Vercel project, open **Settings**, then **Domains**, and add the domain (for example `toolkit.taleemabad.com`). Vercel shows the DNS record to add at the domain provider. HTTPS is set up automatically.

## Check after each deploy

- Home, one study page, Dictionary, Protocols and Tools open without errors.
- The calculator and the study chooser respond.
- Fonts load (headings use the Newsreader serif).
- An unknown address such as `/nothing-here` shows the "This page is not here" page.
