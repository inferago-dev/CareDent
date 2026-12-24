import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const TTL_MS = 30 * 60 * 1000;

// A signed, short-lived token sent in a custom header. The browser can read
// the token only from an origin permitted by the API's CORS policy.
export function createCsrfTokens(secret) {
  const sign = (value) => createHmac('sha256', secret).update(`caredent-csrf-v1:${value}`).digest('base64url');
  const issue = (now = Date.now()) => {
    const expiresAt = now + TTL_MS;
    const value = `${expiresAt}.${randomBytes(24).toString('base64url')}`;
    return { token: `${value}.${sign(value)}`, expiresAt };
  };
  const verify = (token, now = Date.now()) => {
    if (typeof token !== 'string' || !/^\d{13}\.[A-Za-z0-9_-]{32}\.[A-Za-z0-9_-]{43}$/.test(token)) return false;
    const [expiry, nonce, signature] = token.split('.');
    const expiresAt = Number(expiry);
    if (expiresAt <= now || expiresAt > now + TTL_MS) return false;
    const expected = Buffer.from(sign(`${expiry}.${nonce}`));
    return timingSafeEqual(Buffer.from(signature), expected);
  };
  const guard = (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || verify(req.get('X-CSRF-Token'))) return next();
    return res.status(403).json({ success: false, code: 'CSRF_INVALID', message: 'Refresh your security token and try again.' });
  };
  return { issue, verify, guard };
}
