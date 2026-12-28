# GlassDay

A private, single-owner planner and weekly dashboard for Kuala Lumpur time. GitHub stores the source and deploys it to your Cloudflare Worker. Cloudflare D1 stores tasks and activity. This deployment is separate from the original GlassDay Site.

## First deployment

1. Use [MackyKavinsky/Glassday](https://github.com/MackyKavinsky/Glassday) on the main branch. The application source and .github workflow belong at the repository root.
2. In Cloudflare, enable Workers and a workers.dev subdomain, then create a D1 database named glassday. Copy the database ID and the account ID.
3. Create a Cloudflare API token scoped to your account with Workers Scripts Edit and D1 Edit. In GitHub, open Settings → Secrets and variables → Actions. Add CLOUDFLARE_API_TOKEN and PLANNER_PASSWORD as repository secrets. Generate a unique password with at least 20 printable ASCII characters and no spaces. Add CLOUDFLARE_ACCOUNT_ID and D1_DATABASE_ID as repository variables.
4. In Actions, select Deploy private GlassDay and Run workflow on main. Future pushes deploy automatically. The workflow applies the schema to the same D1 database on each run. The Worker rejects requests until the password has been configured.
5. Open the HTTPS workers.dev address from the deploy log. The browser sign-in uses the username mackyy and your PLANNER_PASSWORD. Keep the password in your password manager. Update the GitHub secret and rerun the workflow to rotate it.

## Bring existing tasks across

In the original signed-in GlassDay, open Dashboard → Back up or move your planner → Export planner. In the new empty planner, open the same section and import that JSON. The copy includes saved tasks, categories, completion events and recorded focus sessions. A running session is captured up to export time and is stopped in the copy. The two installations use independent databases after migration. Keep the backup private and out of the repository.

## Metrics

Weeks run Monday to Sunday in Kuala Lumpur. Planned hours and completion rates use tasks currently scheduled for that week. Unscheduled tasks do not count towards either figure. A category with no label appears as Uncategorized. The completion rate is currently completed scheduled tasks divided by scheduled tasks. Daily completion activity counts distinct tasks marked complete on each date, including Later tasks. Focus time sums elapsed running timer intervals and caps each at timer expiry. Events predating tracking are unavailable. Pauses, resets, completion and switching tasks close the current interval.

## Local check

Use Node 24. Run npm ci and npm run build. Put PLANNER_PASSWORD in a local .dev.vars file. Run npx wrangler d1 migrations apply DB --local and npm run dev. Visit the local address printed by Wrangler. Remote deploys use the GitHub variables above.
