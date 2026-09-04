import type { NextApiRequest, NextApiResponse } from 'next';
import { spawn } from 'child_process';
import path from 'path';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { action } = req.body;
    
    if (action === 'start') {
      try {
        const daemonPath = path.join(process.cwd(), 'src', 'whatsapp-daemon.js');
        const child = spawn('node', [daemonPath], {
          detached: true,
          stdio: 'ignore',
          cwd: process.cwd()
        });
        
        child.unref(); // Allow the parent (Next.js) to exit independently of the child
        
        return res.status(200).json({ success: true, message: 'Daemon started' });
      } catch (error) {
        return res.status(500).json({ error: 'Failed to start daemon' });
      }
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
