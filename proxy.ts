import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Hard bypass API/static routes just to guarantee NextAuth endpoints aren't redirected to /install
  if (pathname.startsWith('/api') || pathname.startsWith('/_next')) {
    return NextResponse.next();
  }

  // কুকি চেক করে ইনস্টল স্ট্যাটাস দেখা (Edge Runtime এ fs/path সাপোর্ট করে না)
  const isInstalled = request.cookies.get('site_installed')?.value === 'true';

  // যদি কুকি না থাকে এবং ব্যবহারকারী /install পেজে না থাকে, তাহলে API এর মাধ্যমে চেক করুন
  if (!isInstalled && pathname !== '/install') {
    try {
      const checkUrl = new URL('/api/check-install', request.url);
      const res = await fetch(checkUrl);
      const data = await res.json();

      if (data.isInstalled) {
        // যদি ইনস্টল করা থাকে, তাহলে কুকি সেট করে দিন এবং সামনে এগোতে দিন
        const response = NextResponse.next();
        response.cookies.set('site_installed', 'true', { path: '/' });
        return response;
      } else {
        return NextResponse.redirect(new URL('/install', request.url));
      }
    } catch (error) {
      return NextResponse.next();
    }
  }

  // যদি ইনস্টল করা থাকে এবং ব্যবহারকারী /install পেজে যাওয়ার চেষ্টা করে
  if (isInstalled && pathname === '/install') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
