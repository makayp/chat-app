export async function GET(_req: Request, {params}: {params: Promise<{ filename: string }>}) {
  const {filename} = await params;
  const key = process.env.MEDIA_ACCESS;
  if (!key || process.env.VERCEL_ENV !== 'production' || !/^[^/\\]+\.(png|jpe?g|pdf)$/i.test(filename)) {
    return new Response(null,{status:404});
  }
  const media = await fetch(`${process.env.CHAT_ORIGIN}/live/chat/api/uploads/${encodeURIComponent(filename)}`, {
    headers:{'X-Service-Key':key}, redirect:'error', cache:'no-store'
  });
  if (!media.ok) return new Response(null,{status:media.status});
  return new Response(media.body,{headers:{
    'Cache-Control':'private, no-store',
    'Content-Type':media.headers.get('content-type') || 'application/octet-stream',
    'X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'; sandbox",
  }});
}
