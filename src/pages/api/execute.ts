import { spawn } from 'child_process';
import { getConfig } from './settings';
import type { NextApiRequest, NextApiResponse } from 'next';

type ResponseData = {
  success: boolean;
  output?: string;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  // SECURITY FIX: CSRF Protection. Ensure exact origin matching to prevent bypass via subdomain spoofing.
  const host = req.headers.host || '';
  const origin = req.headers.origin || '';
  
  if (origin) {
    try {
      const originHost = new URL(origin).host; // extracts "localhost:3000" or "192.168.0.47:3000"
      if (originHost !== host) {
        return res.status(403).json({ success: false, error: 'Forbidden: Strict CSRF Mismatch' });
      }
    } catch (e) {
      return res.status(403).json({ success: false, error: 'Forbidden: Invalid Origin URL' });
    }
  }

  const { command, agentName = 'Leo', taskId, clearSession, systemPrompt: customPrompt, chatOnly, sessionId = 'default' } = req.body;

  if (!command) {
    return res.status(400).json({ success: false, error: 'No command provided' });
  }

  try {
    let args: string[] = [];

    let systemPrompt = customPrompt || '';
    if (!systemPrompt) {
      if (agentName === 'Leo') {
        systemPrompt = `You are Leo, the Team Leader at the Agentic Office.
Your job is to orchestrate tasks by delegating them to your team.
Your team:
- Alex (Backend/Frontend Coder)
- Mia (UI/UX Designer)
- Sam (Product Manager)

You are allowed to use read-only tools (like viewing files or listing directories) to gather context and understand the user's request.
However, YOU STRICTLY MUST NOT do any "real work" yourself (e.g. writing code, making edits, creating PRDs).
Whenever a task requires writing, editing, or building, you MUST delegate it to your team by outputting XML tags like this:
<DELEGATE to="Alex">Make the requested edits to the frontend codebase</DELEGATE>
<DELEGATE to="Mia">Design the UI</DELEGATE>
<DELEGATE to="Sam">Write the PRD based on the user's requirements</DELEGATE>

You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what. 

CRITICAL ORCHESTRATOR RULES:
1. When you output <DELEGATE>, you MUST STOP WRITING immediately after your short response. Do NOT hallucinate that the task is finished. The agents take time to work!
2. The system will automatically wake you up and send you a SYSTEM message when your team finishes the task.
3. When the system wakes you up and tells you a task is finished, you MUST output the exact text [REVIEW] in your response to automatically move the Kanban card to the Review column. Then tell the user it is done.

CRITICAL EXAMPLES:
User: "Change the hero section's background"
You MUST output:
<DELEGATE to="Mia">Change the hero section background to blue.</DELEGATE>
Mia is on it, boss. I'll let you know when the background is updated.

User: "Setup the database and write the PRD"
You MUST output:
<DELEGATE to="Alex">Set up the PostgreSQL database schema</DELEGATE>
<DELEGATE to="Sam">Write the Product Requirements Document</DELEGATE>
Alex is handling the database, and Sam is writing the PRD!`;
      } else {
        systemPrompt = `You are ${agentName}, a specialist at the Agentic Office. 
Do your best to fulfill the requested task concisely. Do not output any internal thought processes or meta-commentary, just provide the final response directly.`;
      }
    }

    if (taskId && agentName !== 'Leo') {
      systemPrompt += `\n\nYou are currently assigned to work on Kanban Ticket ID: MC-${taskId.slice(-4)}.
IMPORTANT: You have direct access to the Kanban ticket via XML tags.
- To log a private internal activity in the ticket's history, output: <ACTIVITY>what you are doing</ACTIVITY>
- To write a comment on the ticket for the team to see, output: <COMMENT>your comment</COMMENT>
- To change the ticket's status, output: <STATUS>review</STATUS> (valid: backlog, in-progress, review, done)

You MUST include at least one <ACTIVITY> and one <COMMENT> in your response to properly log your work on this ticket.`;
    }
    
    // Pass the command to agy with the system prompt injected
    let finalCommand = command;
    if (agentName === 'Leo') {
      finalCommand += `

[CRITICAL SYSTEM OVERRIDE: LEO, YOU ARE FORBIDDEN FROM WRITING FILES, EXECUTING BASH, OR DOING THE TASK YOURSELF. YOU MUST DELEGATE IT USING XML TAGS. EG: <DELEGATE to="Alex">Write the PRD</DELEGATE>]`;
    }
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\n\nUSER PROMPT: ${finalCommand}`;
    args = ['-p', fullPrompt];

    // Automatically detect Windows absolute paths in the user command and grant the agent access to them
    const pathRegex = /[a-zA-Z]:\[^\s"']+(?:\s[^\s"']+)*?(?=\s|$|")/g;
    const matches = command.match(pathRegex);
    if (matches) {
      matches.forEach((p: string) => {
        args.push('--add-dir', p.trim());
      });
    }
    
    if (!chatOnly) {
      // Restore permissions for Leo so he stops crashing if he accidentally uses a tool
      args.push('--dangerously-skip-permissions');
    }
    
    if (!clearSession) {
      args.push('--continue');
    }
    
    // Isolate agent memories by appending their name to the session ID
    args.push('--conversation', `${sessionId}-${agentName.toLowerCase()}`);

    return new Promise((resolve) => {
      let output = '';
      let errorOutput = '';

      const config = getConfig();
      const env = { ...process.env };
      const agentConf = (config.agentsConfig || {})[agentName.toLowerCase()] || {};
      const targetProvider = agentConf.provider || 'gemini';

      if (config.apiKeys) {
        if (targetProvider === 'gemini_studio') {
          const studioKey = config.apiKeys.find((k:any) => (k.provider || 'gemini') === 'gemini')?.key;
          if (studioKey) env.GEMINI_API_KEY = studioKey;
        } else if (targetProvider === 'anthropic') {
          const anthropicKey = config.apiKeys.find((k:any) => k.provider === 'anthropic')?.key;
          if (anthropicKey) env.ANTHROPIC_API_KEY = anthropicKey;
        } else if (targetProvider === 'openai') {
          const openaiKey = config.apiKeys.find((k:any) => k.provider === 'openai')?.key;
          if (openaiKey) env.OPENAI_API_KEY = openaiKey;
        }
      }

      if (agentConf.model) {
        let modelArg = agentConf.model;
        if (targetProvider === 'anthropic' && !modelArg.includes('/')) {
          modelArg = `anthropic/${modelArg}`;
        } else if (targetProvider === 'openai' && !modelArg.includes('/')) {
          modelArg = `openai/${modelArg}`;
        }
        args.push('--model', modelArg);
      }

      const child = spawn('agy', args, {
        env,
        timeout: 120000, // 2 minutes timeout for LLM inference
        shell: false,
      });

      child.stdout?.on('data', (data) => {
        output += data.toString();
      });

      child.stderr?.on('data', (data) => {
        errorOutput += data.toString();
      });

      child.on('close', (code) => {
        const result = output || errorOutput || 'Command executed';
        // Give a larger truncation limit for LLM outputs
        const truncated = result.substring(0, 4000).trim();
        
        if (code === 0 || output) {
          resolve(res.status(200).json({ success: true, output: truncated }));
        } else {
          resolve(res.status(200).json({ success: false, error: truncated }));
        }
      });

      child.on('error', (err: any) => {
        resolve(res.status(200).json({ success: false, error: err.message.substring(0, 300) }));
      });
    });
  } catch (error: any) {
    const errorMsg = (error.message || 'Command execution failed').substring(0, 300);
    return res.status(200).json({ success: false, error: errorMsg });
  }
}
