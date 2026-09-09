import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  
  // Protect root dashboard
  if (url.pathname === '/') {
    const authCookie = req.cookies.get('mc_auth');
    if (!authCookie || authCookie.value !== 'authenticated') {
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  // Protect internal APIs from unauthorized external browser access (CSRF mitigation continues to protect against cross-origin)
  const isProtectedApi = 
    url.pathname.startsWith('/api/execute') || 
    url.pathname.startsWith('/api/crm') || 
    url.pathname.startsWith('/api/memory') || 
    url.pathname.startsWith('/api/wa-daemon');

  if (isProtectedApi) {
    // Webhook bypass check: The whatsapp daemon sends Authorization header.
    const hasBasicAuth = req.headers.get('authorization') === 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=';
    const authCookie = req.cookies.get('mc_auth');
    
    if (!hasBasicAuth && (!authCookie || authCookie.value !== 'authenticated')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }
  
  return NextResponse.next();
}
