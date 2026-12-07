import { createPostgresCommunity } from '../server/postgres-community.mjs';

export default { fetch: createPostgresCommunity({ clientIpHeader: 'x-vercel-forwarded-for' }) };
