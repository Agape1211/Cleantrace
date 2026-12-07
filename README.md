# CleanTrace

CleanTrace is a privacy-first digital content protection MVP built with Next.js, Supabase, TypeScript, and Tailwind CSS.

## Local setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and add the Supabase project values.
3. Apply `supabase/migrations/202612060001_cleantrace_core.sql` in the Supabase SQL editor or Supabase CLI.
4. Add `http://localhost:3000/auth/callback` to the Supabase Auth redirect allow-list.
5. Run `npm run dev` and open `http://localhost:3000`.

## Supabase setup

- Create a Supabase project and copy the project URL and anon key.
- Run the core migration once. It creates profiles, organizations, protected assets, discoveries, cases, requests, monitoring, notifications, subscriptions, RLS policies, and seed platforms.
- Keep the service-role key only in server environment variables.
- Create private storage buckets for protected assets and evidence. Do not expose sensitive media publicly.
- Configure Supabase Auth email templates, the Site URL, and the redirect URL allow-list for registration and password reset. The app uses Supabase Auth's built-in email delivery; no Resend API key or separate email integration is required. Supabase's default email service has sending limits and is intended for evaluation—configure a custom SMTP provider in Supabase Auth settings if production volume or deliverability requires it.

## Vercel setup

Add these environment variables in Vercel:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SEARCH_PROVIDER_API_KEY` when discovery providers are configured
- `NEXT_PUBLIC_APP_URL`
- `CRON_SECRET` for the monitor cron endpoint

Authentication emails are sent by Supabase Auth. Configure email templates, the production Site URL, and allowed redirect URLs in the Supabase dashboard. Supabase's default email delivery has limits; for production-scale delivery, configure custom SMTP in Supabase rather than adding an email API key to the application.

The provided `vercel.json` schedules `/api/cron/monitor` hourly.

## Security model

- Supabase Auth owns sessions; server components verify the session before protected rendering.
- RLS policies restrict customer-owned records to the authenticated owner.
- Public URL submissions reject localhost, private networks, metadata hosts, unsupported schemes, credentials, unresolved DNS, and private resolutions.
- Media similarity remains a candidate signal until human verification.
- Removal requests require explicit authorization and never auto-submit externally.

## Media processing

Media fingerprinting is adapter-based. The initial database model stores fingerprints and processing metadata. Production image processing and video frame extraction should run in a separate worker using FFmpeg/OpenCV rather than inside Vercel functions.

The dashboard's **Media provenance** tool uses the open-source `exifr` package to inspect image metadata in the browser. Video inspection currently reads only duration and dimensions supported by the browser. Files are not uploaded or saved, and no paid API or external geocoding service is used. Embedded capture times, coordinates, and camera details can be missing or altered and are not proof of origin.

## Validation

```bash
npm run lint
npm test
npm run build
```

## Available routes

Public: `/`, `/about`, `/how-it-works`, `/services`, `/pricing`, `/privacy`, `/terms`, `/contact`, `/login`, `/register`, `/forgot-password`

Customer: `/dashboard`, `/dashboard/cases`, `/dashboard/cases/new`, `/dashboard/discoveries`, `/dashboard/protected-assets`, `/dashboard/provenance`, `/dashboard/monitoring`, `/dashboard/notifications`
# Cleantrace
