import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_csrf = """  // SECURITY FIX: CSRF Protection. Ensure origin matches the host header to prevent cross-site requests.
  const host = req.headers.host || '';
  const origin = req.headers.origin || '';
  
  // If origin is present (browser), it MUST match the host (e.g. both are my-vps-ip:3000)
  if (origin && !origin.includes(host)) {
    return res.status(403).json({ success: false, error: 'Forbidden: CSRF Origin Mismatch' });
  }"""

new_csrf = """  // SECURITY FIX: CSRF Protection. Ensure exact origin matching to prevent bypass via subdomain spoofing.
  const host = req.headers.host || '';
  const origin = req.headers.origin || '';
  
  if (origin) {
    try {
      const originHost = new URL(origin).host; // extracts "localhost:3000" or "192.168.0.47:3000"
      if (originHost !== host) {
        return res.status(403).json({ success: false, error: 'Forbidden: Strict CSRF Mismatch' });
      }
    } catch (e) {
      return res.status(403).json({ success: false, error: 'Forbidden: Invalid Origin URL' });
    }
  }"""

content = content.replace(old_csrf, new_csrf)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
