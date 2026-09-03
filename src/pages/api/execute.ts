import { spawn } from 'child_process';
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

  const { command, agentName = 'Leo', taskId, clearSession, systemPrompt: customPrompt } = req.body;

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

When the user gives you a request, DO NOT do the work yourself. 
Instead, delegate the work by outputting XML tags like this:
<DELEGATE to="Alex">Set up the database schema</DELEGATE>
<DELEGATE to="Mia">Create the wireframes</DELEGATE>

You can delegate to multiple people at once. 
After delegating, write a short, friendly response to the user explaining who is doing what.`;
      } else {
        systemPrompt = `You are ${agentName}, a specialist at the Agentic Office. 
Do your best to fulfill the requested task concisely. Output your internal thought process, then provide the solution.`;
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
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\n\nUSER PROMPT: ${command}`;
    args = ['-p', fullPrompt, '--dangerously-skip-permissions'];
    if (!clearSession) {
      args.push('--continue');
    }

    return new Promise((resolve) => {
      let output = '';
      let errorOutput = '';

      const child = spawn('agy', args, {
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
