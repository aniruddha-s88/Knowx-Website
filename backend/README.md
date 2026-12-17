# Website backend/data access

The website data-access API is in `student-leads.ts`. It invokes the
`website-form` Supabase Edge Function with the public anon/publishable key. The
Edge Function validates and saves the application with its server-side
service-role key, then sends or queues one course-details welcome email using
the configured `STUDENT_EMAIL_AUTOMATION_MODE`.
The form maps to:

```text
name, email, phone, college, yearOfStudy, branch, interestedDomain, duration
```

Run or rerun `supabase/student-leads.sql` in the Supabase SQL Editor to install
the application submission ID, email delivery status columns, and public-form
rate-limiter. The default limit is 50 submissions per IP and 5 per email per
hour; set the `STUDENT_LEAD_IP_RATE_LIMIT` Edge Function secret to adjust the
per-IP limit (1-1000). The Edge Function uses the submission ID to avoid
duplicate leads on retries. Email credentials and `WEBSITE_ORIGIN` must be
configured as Supabase Edge Function secrets; Gmail OAuth needs the `gmail.send`
scope. `WEBSITE_ORIGIN` accepts a comma-separated allowlist of exact origins
without trailing slashes, so a temporary ngrok origin can be added alongside
the production website origin.

When the development site is opened through localhost, it uses the local
Vite-only form endpoint. When opened through ngrok or another non-loopback
hostname, it invokes this Supabase Edge Function instead; configure that exact
tunnel origin in `WEBSITE_ORIGIN`. The website's `.env` must contain the public
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for this path. Never expose the
service-role key in the website environment.

The service-role key and Gmail credentials must never be placed in
`apps/website/.env` or exposed to the browser. The form function saves an
application even if Gmail delivery fails; the success screen reports this and
allows retrying the email if delivery was not confirmed.
