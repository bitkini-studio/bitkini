import { NextResponse } from 'next/server'

// <name>.bitkini.com/docs/... 는 app/<name>/docs/... 를 보여줍니다.
const ROOT_DOMAINS = ['bitkini.com', 'localhost']

function getSubdomain(host) {
  const hostname = host.split(':')[0].toLowerCase()
  const root = ROOT_DOMAINS.find((domain) => hostname.endsWith(`.${domain}`))
  if (!root) return null

  const subdomain = hostname.slice(0, -(root.length + 1))
  return subdomain === 'www' ? null : subdomain
}

export function middleware(request) {
  const host = request.headers.get('host') || ''
  const subdomain = getSubdomain(host)
  const url = request.nextUrl.clone()
  const isDocsPath = url.pathname === '/docs' || url.pathname.startsWith('/docs/')

  if (subdomain && isDocsPath) {
    url.pathname = `/${subdomain}${url.pathname}`
    return NextResponse.rewrite(url)
  }

  // 서브도메인 없이 /docs 로 접근하거나, 내부 경로(/<name>/docs)로 직접 접근하면 홈으로 보냅니다.
  return NextResponse.redirect(new URL('/', request.url))
}

export const config = {
  matcher: ['/docs/:path*', '/:site/docs/:path*'],
}
