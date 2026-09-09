import type { NextApiRequest, NextApiResponse } from 'next';
import { getConfig } from './settings';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  
  let { id, provider, key } = req.body;
  
  if (id && !key) {
      const config = getConfig();
      const savedKey = config.apiKeys?.find((k: any) => k.id === id);
      if (savedKey) {
          key = savedKey.key;
          provider = savedKey.provider || 'gemini';
      }
  }

  if (!key) return res.status(400).json({ valid: false, error: 'No key provided' });

  try {
    if (provider === 'gemini') {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
      if (response.status === 200) return res.status(200).json({ valid: true });
      return res.status(200).json({ valid: false, error: 'Invalid Gemini API Key' });
    }
    
    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${key}` }
      });
      if (response.status === 200) return res.status(200).json({ valid: true });
      return res.status(200).json({ valid: false, error: 'Invalid OpenAI API Key' });
    }
    
    if (provider === 'anthropic') {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 
          'x-api-key': key, 
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        body: JSON.stringify({ model: 'claude-3-haiku-20240307', messages: [{role:'user',content:'test'}], max_tokens: 1 })
      });
      if (response.status === 200) return res.status(200).json({ valid: true });
      return res.status(200).json({ valid: false, error: 'Invalid Anthropic API Key' });
    }

    return res.status(400).json({ valid: false, error: 'Unknown provider' });
  } catch (err: any) {
    return res.status(200).json({ valid: false, error: err.message || 'Network error connecting to provider' });
  }
}
