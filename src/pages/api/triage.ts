import type { NextApiRequest, NextApiResponse } from 'next';
import { spawn } from 'child_process';
import { getConfig } from './settings';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

  try {
    const systemInstruction = `You are a Triage Router for a multi-agent system.
Your job is to analyze the user's prompt and determine if it is an actionable task that requires work, or just casual conversation/greetings.
If it is a task, determine who should handle it:
- Alex: Backend, databases, algorithms, code logic.
- Mia: Frontend, UI/UX, CSS, Tailwind, design.
- Sam: Product manager, PRDs, requirements, planning.
- Ava: Communications, emails, external messaging.
- Leo: Default/Orchestrator if unsure.

Output ONLY a JSON object with this exact schema:
{
  "isTask": boolean,
  "assignee": string
}`;

    const config = getConfig();
    let modelArg = 'flash';
    const triageConf = (config.agentsConfig || {})['triage'] || {};
    if (triageConf.model) {
      modelArg = triageConf.model;
      if (triageConf.provider && triageConf.provider !== 'gemini' && !modelArg.includes('/')) {
        modelArg = `${triageConf.provider}/${modelArg}`;
      }
    }

    const args = [
      '-p', `SYSTEM: ${systemInstruction}\n\nUSER PROMPT: ${prompt}`,
      '--output-format', 'json',
      '--model', modelArg
    ];

        const config = getConfig();
    const env = { ...process.env };
    
    // Inject all stored keys for each provider
    if (config.apiKeys) {
      config.apiKeys.forEach((k: any) => {
        const p = k.provider || 'gemini';
        if (p === 'gemini') env.GEMINI_API_KEY = k.key;
        else if (p === 'anthropic') env.ANTHROPIC_API_KEY = k.key;
        else if (p === 'openai') env.OPENAI_API_KEY = k.key;
      });
    }

    const child = spawn('agy', args, { shell: false, env });

    let output = '';
    child.stdout.on('data', (data) => { output += data.toString(); });

    child.on('close', (code) => {
      if (code !== 0) {
        return res.status(500).json({ isTask: false, assignee: 'Leo' });
      }

      try {
        const result = JSON.parse(output.trim());
        return res.status(200).json(result);
      } catch (e) {
        // Fallback if parsing fails
        return res.status(200).json({ isTask: true, assignee: 'Leo' });
      }
    });
  } catch (error) {
    console.error('Triage error:', error);
    res.status(500).json({ isTask: false, assignee: 'Leo' });
  }
}
