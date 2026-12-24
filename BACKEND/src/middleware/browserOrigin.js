import ApiError from '../utils/ApiError.js';

// Bearer tokens are explicitly attached by the SPA. Validate browser origins
// on mutations as an additional defense for cookies and public forms.
export function browserOriginGuard(clientUrls) {
  const trusted = new Set(clientUrls.split(',').map((url) => url.trim().replace(/\/+$/, '')).filter(Boolean));
  return (req, _res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.get('Origin');
    const referer = req.get('Referer');
    let supplied = origin;
    if (!supplied && referer) {
      try { supplied = new URL(referer).origin; } catch { return next(ApiError.forbidden('Invalid request origin')); }
    }
    if (supplied && !trusted.has(supplied)) return next(ApiError.forbidden('Untrusted request origin'));
    if (!supplied && (req.get('Sec-Fetch-Site') === 'cross-site' ||
      (req.cookies?.token && !req.get('Authorization')?.startsWith('Bearer ')))) {
      return next(ApiError.forbidden('Request origin required'));
    }
    next();
  };
}
