/**
 * The Cloudflare Worker of the production site. Cloudflare serves the React files from dist/ by itself;
 * this code runs only for /api/* and /sanctum/* (see wrangler.jsonc) and forwards them to the Laravel API
 * on Render.
 *
 * Why: the browser then talks to one site only, like the Vite proxy does in development. Sanctum's session
 * cookie and the XSRF-TOKEN cookie belong to this site, so login and CSRF work without a custom domain.
 */

interface Env {
  /** The Render address of the Laravel API, set in the Cloudflare dashboard (Settings > Variables and Secrets). */
  API_ORIGIN: string
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const target = new URL(url.pathname + url.search, env.API_ORIGIN)

    const headers = new Headers(request.headers)
    // Render routes the request by its own host name, not ours.
    headers.delete('Host')
    // The visitor's real IP, set by Cloudflare (a visitor cannot fake it). Laravel reads it so that every
    // visitor has their own rate limit counter. Replacing the header also drops any value the visitor sent.
    headers.set('X-Forwarded-For', request.headers.get('CF-Connecting-IP') ?? '')
    headers.set('X-Forwarded-Proto', 'https')
    headers.set('X-Forwarded-Host', url.host)

    return fetch(target, {
      method: request.method,
      headers,
      body: request.body,
      // Laravel's answer goes back to the browser unchanged, redirects included.
      redirect: 'manual',
    })
  },
} satisfies ExportedHandler<Env>
