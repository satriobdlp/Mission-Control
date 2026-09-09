import type { NextApiRequest, NextApiResponse } from 'next';
import { serialize } from 'cookie';
import { getConfig } from '../settings';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { password } = req.body;
  const config = getConfig();

  if (password === config.masterPassword) {
    const cookie = serialize('mc_auth', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/'
    });

    res.setHeader('Set-Cookie', cookie);
    return res.status(200).json({ success: true });
  }

  return res.status(401).json({ success: false, error: 'Invalid password' });
}
