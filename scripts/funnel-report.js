/** Signups and first purchases per source, last 30 days. Run: node scripts/funnel-report.js */
import { neon } from '@neondatabase/serverless';
import { config } from 'dotenv';

config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

console.table(await sql`
  SELECT coalesce(s.source, 'unknown') AS source,
         count(*)::int AS signups,
         count(p.user_id)::int AS first_purchases
  FROM users u
  LEFT JOIN signup_sources s ON s.user_id = u.id
  LEFT JOIN (SELECT DISTINCT user_id FROM credit_transactions WHERE reason = 'topup') p ON p.user_id = u.id
  WHERE u.created_at > now() - interval '30 days'
  GROUP BY 1
  ORDER BY 2 DESC
`);
