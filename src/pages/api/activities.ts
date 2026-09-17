import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const file = path.join(process.cwd(), 'data', 'activities.json');
  
  if (req.method === 'POST') {
    const { agentName, text, type } = req.body;
    let acts = [];
    if (fs.existsSync(file)) {
      acts = JSON.parse(fs.readFileSync(file, 'utf8'));
    }
    acts.push({ id: Date.now().toString(), agentName, text, type, time: new Date().toISOString() });
    
    // keep last 50
    if (acts.length > 50) acts = acts.slice(-50);
    
    fs.writeFileSync(file, JSON.stringify(acts, null, 2));
    return res.status(200).json({ success: true });
  }

  if (req.method === 'GET') {
    let acts = [];
    if (fs.existsSync(file)) {
      acts = JSON.parse(fs.readFileSync(file, 'utf8'));
    }
    return res.status(200).json(acts);
  }
}
