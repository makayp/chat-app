export async function POST(req: Request) {
  const key = process.env.MEDIA_ACCESS;
  if (process.env.VERCEL_ENV !== 'production' || !key) return new Response(null, {status:403});
  const form = await req.formData();
  const result = await fetch(`${process.env.CHAT_ORIGIN}/live/chat/api/upload`, {
    method:'POST', headers:{'X-Service-Key':key}, body:form, redirect:'error',
  });
  if (!result.ok) return new Response(null,{status:result.status});
  const { urls } = await result.json();
  return Response.json({urls:urls.map((url:string)=>
    new URL('/media/' + new URL(url).pathname.split('/').pop(),req.url).href)});
}
