# Global BG Data web app

The React app uses the Inspinia JavaScript starter in `React_template/StarterKit/JS`. Its homepage displays mosquito trapping records from `public.global_bg_records`, ordered by `record_id`.

## Run locally

Run these commands from the repository root with Node.js 22.12 or later.

```bash
cd web/React_template/StarterKit/JS
npm ci
```

If `.env.local` is missing, copy `.env.example` to `.env.local` and fill in the project URL and publishable key. Run `npm run dev` and open the local URL Vite prints. The template includes the table settings below.

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | The Supabase Project URL. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | The publishable key or legacy `anon` key from the Supabase dashboard. This value is embedded in the browser bundle. |
| `VITE_SUPABASE_SCHEMA` | The schema exposed through the Data API. Defaults to `public`. |
| `VITE_SUPABASE_TABLE` | The exact table or view name within that schema. Defaults to `global_bg_records`. |
| `VITE_SUPABASE_ORDER_BY` | A unique, non-null ID column or comma-separated set of matching columns for stable pagination. Defaults to `record_id`. |

The view reads with the Supabase `anon` role. Use an exposed table or view with read access for that role only if those records are intended to be public. A successful request can return zero rows when Row Level Security filters them out. [Supabase Data API permissions](https://supabase.com/docs/guides/database/secure-data)

## Enable inserts without sign-in

The **Add record** and **Import records** pages use the anonymous Supabase connection. To test saving records, run [enable-anonymous-inserts.sql](enable-anonymous-inserts.sql) in the SQL Editor of your test project. The table must already have Row Level Security enabled. Anyone with access to that project's public API can submit records while this policy is active, including from outside the web app.

To turn anonymous inserts off again, run [enable-record-inserts.sql](enable-record-inserts.sql). This restores the contributor-only database policy. Restore the sign-in version of the app if contributors still need to save records.

**Add record** provides fields grouped by sampling, location and trap, and catch and identification. **Import records** includes a downloadable CSV template and accepts comma-separated CSV or the first worksheet of an Excel `.xlsx` file, up to 5 MB. Every input field is optional. Blank import rows are skipped. Supabase generates `record_id`, `created_at`, and `updated_at`; the importer ignores those columns if present. Use local dates or timestamps without a time zone and enter trapping effort as a PostgreSQL interval, such as `1 day 12 hours`. Keep identifiers and postal codes formatted as text in Excel to preserve leading zeros.

The template uses the deployed table's column names, which differ from some of the repository's data-submission columns. Use the template when preparing a file for the web app. The preview validates the entire file before sending it in a single insert request. Existing database constraints, including any unique key on record IDs, apply to both insert pages.

## Deploy to GitHub Pages

1. In the GitHub repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Open **Settings → Secrets and variables → Actions → Variables**. Create repository variables named `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with the values from your local `.env.local`. Use the browser-safe publishable or legacy `anon` key.
3. Commit the workflow and the React starter files, including `package-lock.json`, and get them onto `main`. The workflow runs when app or workflow changes reach `main`. To run it manually, open **Actions → Deploy BG Data to GitHub Pages → Run workflow** and select `main`.
4. Open the deployment link in the successful workflow run. The default project URL is `https://mosquito-alert.github.io/global-bg-data/`.

The [workflow](../.github/workflows/deploy-pages.yml) installs npm dependencies, builds the React app, and publishes its `dist/` directory. Vite generates relative asset paths for the project site. [Vite GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages)
