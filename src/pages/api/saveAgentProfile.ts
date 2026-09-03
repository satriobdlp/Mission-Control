import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { agentName, skillset, personality } = req.body;

  if (!agentName) {
    return res.status(400).json({ success: false, error: 'agentName is required' });
  }

  try {
    const rootDir = process.cwd();
    const agentDir = path.join(rootDir, 'agents', agentName.toLowerCase());

    if (!fs.existsSync(agentDir)) {
      fs.mkdirSync(agentDir, { recursive: true });
    }

    if (skillset !== undefined) {
      fs.writeFileSync(path.join(agentDir, 'AGENTS.md'), skillset, 'utf-8');
    }
    if (personality !== undefined) {
      fs.writeFileSync(path.join(agentDir, 'SOUL.md'), personality, 'utf-8');
    }

    return res.status(200).json({ success: true, path: agentDir });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
