import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from 'next';

const dataDir = path.join(process.cwd(), 'data');
const togglesFile = path.join(dataDir, 'toggles.json');

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(togglesFile)) fs.writeFileSync(togglesFile, '{}', 'utf8');

  if (req.method === 'GET') {
    const data = fs.readFileSync(togglesFile, 'utf8');
    return res.status(200).json(JSON.parse(data));
  }

  if (req.method === 'POST') {
    const { phone, active } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone required' });

    const data = JSON.parse(fs.readFileSync(togglesFile, 'utf8'));
    data[phone] = active;
    
    fs.writeFileSync(togglesFile, JSON.stringify(data, null, 2), 'utf8');
    return res.status(200).json({ success: true, toggles: data });
  }

  return res.status(405).end();
}
