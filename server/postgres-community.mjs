import postgres from 'postgres';
import { community, initial } from './community.mjs';

export function createPostgresCommunity({ clientIpHeader } = {}) {
  const url = process.env.DATABASE_URL;
  const sql = url ? postgres(url, { ssl: 'require', max: 1, prepare: false }) : null;
  const store = sql ? {
    async read() {
      const [row] = await sql`select value from cendii_state where id=1`;
      return row?.value ?? initial();
    },
    async change(update) {
      return sql.begin(async transaction => {
        await transaction`insert into cendii_state (id,value) values (1,${transaction.json(initial())}) on conflict do nothing`;
        const [row] = await transaction`select value from cendii_state where id=1 for update`;
        const state = row.value;
        const result = update(state);
        await transaction`update cendii_state set value=${transaction.json(state)} where id=1`;
        return result;
      });
    },
  } : null;

  return community(store, {
    secret: process.env.SESSION_SECRET,
    adminPassword: process.env.ADMIN_PASSWORD,
    invites: (process.env.MEMBER_CODES ?? '').split(',').map(code => code.trim()).filter(Boolean),
    clientIpHeader,
  });
}
