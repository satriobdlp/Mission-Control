import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_csrf = """  // SECURITY FIX: CSRF Protection. Ensure requests only come from localhost.
  const host = req.headers.host || '';
  const origin = req.headers.origin || '';
  const isLocalhost = host.includes('localhost') || host.includes('127.0.0.1');
  
  // If origin is present, it must be localhost. If not present (e.g., cURL/Server), host must be localhost.
  if (!isLocalhost || (origin && !origin.includes('localhost') && !origin.includes('127.0.0.1'))) {
    return res.status(403).json({ success: false, error: 'Forbidden: Invalid Origin' });
  }"""

new_csrf = """  // SECURITY FIX: CSRF Protection. Ensure origin matches the host header to prevent cross-site requests.
  const host = req.headers.host || '';
  const origin = req.headers.origin || '';
  
  // If origin is present (browser), it MUST match the host (e.g. both are my-vps-ip:3000)
  if (origin && !origin.includes(host)) {
    return res.status(403).json({ success: false, error: 'Forbidden: CSRF Origin Mismatch' });
  }"""

content = content.replace(old_csrf, new_csrf)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
