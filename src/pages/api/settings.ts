import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const configFile = path.join(dataDir, 'config.json');

export function getConfig() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  
  let config: any = {};
  if (!fs.existsSync(configFile)) {
    config = {
      masterPassword: 'missioncontrol',
      whatsappSecret: 'admin:missioncontrol',
      apiKeys: [] 
    };
  } else {
    config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  }

  if (!config.apiKeys) config.apiKeys = [];

  // Auto-seed the existing .env key if the array is completely empty
  if (config.apiKeys.length === 0 && process.env.GEMINI_API_KEY) {
    config.apiKeys.push({
      id: 'default-env-key',
      label: 'Default (.env) Key',
      key: process.env.GEMINI_API_KEY,
      isActive: true
    });
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2), 'utf8');
  } else if (!fs.existsSync(configFile)) {
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2), 'utf8');
  }

  return config;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const config = getConfig();
    // Return api keys, but mask them slightly for security in the frontend
    const maskedKeys = config.apiKeys.map((k: any) => ({
      ...k,
      key: k.key.length > 8 ? `${k.key.substring(0, 4)}...${k.key.substring(k.key.length - 4)}` : k.key,
      isMasked: true
    }));

    return res.status(200).json({ 
      whatsappSecret: config.whatsappSecret,
      apiKeys: maskedKeys,
      agentsConfig: config.agentsConfig || {}
    });
  }

  if (req.method === 'POST') {
    const { currentPassword, newPassword, whatsappSecret, apiKeys, agentsConfig } = req.body;
    const config = getConfig();
    if (agentsConfig !== undefined) config.agentsConfig = agentsConfig;
    
    if (newPassword) {
      if (currentPassword !== config.masterPassword) {
        return res.status(401).json({ success: false, error: 'Incorrect current password' });
      }
      config.masterPassword = newPassword;
    }

    if (whatsappSecret) config.whatsappSecret = whatsappSecret;
    
    // For API keys, if they send an unmasked key we save it. If they send a masked key back, we keep the original.
    if (apiKeys && Array.isArray(apiKeys)) {
      const updatedKeys = apiKeys.map((incoming: any) => {
        if (incoming.isMasked) {
          // Find original
          const original = config.apiKeys.find((k: any) => k.id === incoming.id);
          return { ...incoming, key: original ? original.key : incoming.key };
        }
        return incoming;
      });
      // Ensure only one is active
      const activeCount = updatedKeys.filter((k: any) => k.isActive).length;
      if (activeCount > 1) {
        let foundActive = false;
        updatedKeys.forEach((k: any) => {
          if (k.isActive && !foundActive) foundActive = true;
          else k.isActive = false;
        });
      } else if (activeCount === 0 && updatedKeys.length > 0) {
        updatedKeys[0].isActive = true;
      }
      config.apiKeys = updatedKeys;
    }

    fs.writeFileSync(configFile, JSON.stringify(config, null, 2), 'utf8');
    return res.status(200).json({ success: true });
  }

  return res.status(405).end();
}
