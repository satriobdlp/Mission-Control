import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const dataFile = path.join(process.cwd(), 'data', 'leads.json');

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    if (!fs.existsSync(dataFile)) {
      return res.status(200).json([]);
    }
    const data = fs.readFileSync(dataFile, 'utf8');
    return res.status(200).json(JSON.parse(data).reverse()); // Newest first
  } 
  
  if (req.method === 'POST') {
    const { name, phone, topic, status, notes, userMessage, agentReply } = req.body;
    let leads = [];
    
    if (fs.existsSync(dataFile)) {
      leads = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    }
    
    const newLead = {
      id: Date.now().toString(),
      name: name || 'Unknown',
      phone: phone || 'Unknown',
      topic: topic || 'General Inquiry',
      status: status || 'New',
      notes: notes || '',
      userMessage: userMessage || '',
      agentReply: agentReply || '',
      date: new Date().toISOString()
    };
    
    leads.push(newLead);
    fs.writeFileSync(dataFile, JSON.stringify(leads, null, 2));
    
    return res.status(200).json({ success: true, lead: newLead });
  }

  res.status(405).json({ error: 'Method not allowed' });
}
