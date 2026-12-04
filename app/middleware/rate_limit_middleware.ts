import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export interface RateLimitOptions {
  maxAttempts?: number
  windowMs?: number
}

interface RateLimitEntry {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

/**
 * Clears all stored rate-limit counters (useful in automated tests).
 */
export function clearRateLimits() {
  rateLimitStore.clear()
}

/**
 * Simple in-memory fixed-window rate limiter middleware to protect
 * authentication and track-unlock routes against brute-force attacks.
 */
export default class RateLimitMiddleware {
  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: RateLimitOptions = {}
  ) {
    const maxAttempts = options.maxAttempts ?? 5
    const windowMs = options.windowMs ?? 60_000
    const now = Date.now()

    const ip = ctx.request.ip() || 'unknown'
    const routePattern = ctx.route?.pattern || ctx.request.url()
    const key = `${ip}:${ctx.request.method()}:${routePattern}`

    const existing = rateLimitStore.get(key)
    let entry: RateLimitEntry

    if (!existing || existing.resetAt <= now) {
      entry = { count: 1, resetAt: now + windowMs }
      rateLimitStore.set(key, entry)
    } else {
      existing.count += 1
      entry = existing
    }

    const remaining = Math.max(0, maxAttempts - entry.count)
    ctx.response.header('X-RateLimit-Limit', String(maxAttempts))
    ctx.response.header('X-RateLimit-Remaining', String(remaining))

    if (entry.count > maxAttempts) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
      ctx.response.header('Retry-After', String(retryAfterSeconds))

      const message = `Muitas tentativas em sequência. Aguarde ${retryAfterSeconds}s e tente novamente.`

      if (ctx.request.accepts(['html', 'json']) === 'json' || ctx.request.ajax()) {
        return ctx.response.tooManyRequests({ error: message, retryAfterSeconds })
      }

      ctx.session.flashExcept(['password', 'passwordConfirmation'])
      ctx.session.flash('error', message)
      return ctx.response.redirect().back()
    }

    return next()
  }
}
