import { createHmac } from 'node:crypto';
export async function POST() {
  const key = process.env.CHAT_TICKET_KEY;
  if (!key || process.env.VERCEL_ENV !== 'production') return new Response(null, {status:403});
  const until = String(Date.now() + 60000);
  const sig = createHmac('sha256',key).update('chat:' + until).digest('hex');
  return Response.json({ticket:until+'.'+sig},{headers:{'Cache-Control':'no-store'}});
}
