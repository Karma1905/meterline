# Supabase and Resend Setup

## Supabase

1. Create a Supabase project.
2. Open the SQL editor.
3. Run [supabase/schema.sql](supabase/schema.sql).
4. Copy the project URL and service-role key into `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Do not expose `SUPABASE_SERVICE_ROLE_KEY` in a client component or `NEXT_PUBLIC_*` variable.

The `meterline_reports` table stores public report JSON (including submitted workload lines) and a public UUID. The `meterline_leads` table stores email and optional company, role, and spend band data with no public read policy. The `meterline_signups` table stores the email and type of price-alert and capacity-call requests, also with no public read policy. The SQL also creates private rate-limit and daily-budget tables plus atomic RPC functions used by the intake, report, and signup endpoints. A capacity-call signup records a request for Meterline follow-up; it does not create a calendar booking.

## Resend

1. Create a Resend API key.
2. Verify a sending domain or use an approved Resend test sender for development.
3. Add:

```env
RESEND_API_KEY=re_your_key
REPORT_EMAIL_FROM=Costwise <reports@your-domain.com>
NEXT_PUBLIC_APP_URL=https://your-deployed-domain.example
```

If Resend variables are absent, the report is still saved but `emailSent` is false and the UI shows that email delivery is not configured.

## Abuse protection

- Report and lead submissions are limited to five requests per IP per ten minutes using a persistent Supabase RPC.
- Intake is limited to ten requests per IP per minute and shares a global daily estimated spend cap across the configured provider key.
- Price-alert and capacity-call signups are limited to five requests per IP per ten minutes and are stored in `meterline_signups`.
- Email and optional fields are validated with Zod and maximum lengths.
- Supabase lead reads are blocked by RLS in [supabase/schema.sql](supabase/schema.sql); lead access requires server-side service-role code.
- Public report routes contain cost/model data only. Email, company name, role, and spend band are not stored in `public_report` JSON.

## Local check

The application starts without Supabase or Resend. Saving a report returns a configuration error until the environment variables and SQL tables are configured.
