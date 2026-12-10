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

## Enable contributor inserts

The **Add record** and **Import records** pages write directly to `public.global_bg_records`. Public browsing uses the existing anonymous connection. Insert pages use Supabase Auth email and password accounts.

1. In the Supabase SQL Editor, run [enable-record-inserts.sql](enable-record-inserts.sql). It expects Row Level Security to be enabled and keeps the existing read policies in place. Use the actual table behind the Data API for inserts.
2. Create or select a confirmed email/password account in Supabase Auth. A project administrator must set the account's **app metadata** to include `"bg_records_contributor": true` using the Supabase Auth Admin API or the following SQL. Use the user's UUID from **Authentication → Users**.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
       || '{"bg_records_contributor": true}'::jsonb
   where id = '<user UUID>';
   ```

3. Sign in from either insert page. After changing contributor access, sign out and back in to refresh the account's token.

**Add record** provides fields grouped by sampling, location and trap, and catch and identification. **Import records** includes a downloadable CSV template and accepts comma-separated CSV or the first worksheet of an Excel `.xlsx` file, up to 5 MB. The six required headers are `record_id`, `sampling_id`, `trap_status`, `country`, `latitude`, and `longitude`. Optional headers can be omitted. Keep identifiers and postal codes formatted as text in Excel to preserve leading zeros.

The template uses the deployed table's column names, which differ from some of the repository's data-submission columns. Use the template when preparing a file for the web app. The preview validates the entire file before sending it in a single insert request. Existing database constraints, including any unique key on record IDs, apply to both insert pages.

## Deploy to GitHub Pages

1. In the GitHub repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Open **Settings → Secrets and variables → Actions → Variables**. Create repository variables named `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with the values from your local `.env.local`. Use the browser-safe publishable or legacy `anon` key.
3. Commit the workflow and the React starter files, including `package-lock.json`, and get them onto `main`. The workflow runs when app or workflow changes reach `main`. To run it manually, open **Actions → Deploy BG Data to GitHub Pages → Run workflow** and select `main`.
4. Open the deployment link in the successful workflow run. The default project URL is `https://mosquito-alert.github.io/global-bg-data/`.

The [workflow](../.github/workflows/deploy-pages.yml) installs npm dependencies, builds the React app, and publishes its `dist/` directory. Vite generates relative asset paths for the project site. [Vite GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages)
