import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const memoryDir = path.join(process.cwd(), 'data', 'memory');

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    if (!fs.existsSync(memoryDir)) {
      return res.status(200).json([]);
    }
    
    const { file } = req.query;
    
    if (file) {
      // Return file content
      const safeFile = path.basename(file as string);
      const filePath = path.join(memoryDir, safeFile);
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        return res.status(200).json({ content });
      }
      return res.status(404).json({ error: 'File not found' });
    }
    
    // Return list of files
    const files = fs.readdirSync(memoryDir);
    const memories = files.map(filename => {
      const stats = fs.statSync(path.join(memoryDir, filename));
      return {
        id: filename,
        filename: filename,
        size: stats.size,
        date: stats.mtime.toISOString()
      };
    });
    
    return res.status(200).json(memories);
  }

  res.status(405).json({ error: 'Method not allowed' });
}
