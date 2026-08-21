const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, number[]>();
export function consumePasswordAttempt(token: string, ip: string) { const key = `${token}:${ip}`; const now = Date.now(); const active = (attempts.get(key) ?? []).filter((time) => time > now - WINDOW_MS); if (active.length >= MAX_ATTEMPTS) return { allowed: false, retryAfter: Math.ceil((active[0] + WINDOW_MS - now) / 1000) }; active.push(now); attempts.set(key, active); return { allowed: true, retryAfter: 0 }; }
