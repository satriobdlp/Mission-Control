import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';


export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { remoteJid, text, pushName } = req.body;
  if (!text || !remoteJid) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  res.status(200).json({ status: 'received' });
  console.log(`[Webhook] Processing incoming WhatsApp message from ${pushName || remoteJid}`);

  try {
    const safeText = text.trim();
    
    // Triage using /api/execute
    const triagePrompt = `You are a strict routing evaluator. Does this message ask ANY question or mention ANY detail regarding 'Mission Control' (including pricing, costs, system requirements, features, general info, or asking to speak to a human)? 
If NO (completely unrelated), output exactly: NO
If YES (related to Mission Control), output YES followed by a pipe '|' and exactly one of these statuses: 
- 'Leads' (asking for price/cost/quote)
- 'Handoff to human' (asking for a person/human)
- 'Prospect' (general questions, requirements, features, what is it, etc.)
Example output: YES|Prospect
Message: "${safeText}"`;
    
    const triageRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({
        command: triagePrompt,
        agentName: 'Leo',
        clearSession: true,
        systemPrompt: "You are a classifier. Respond ONLY in the requested format."
      })
    });
    
    const triageData = await triageRes.json();
    const triageOutput = (triageData.output || '').trim();
    
    if (triageOutput.toUpperCase().startsWith('NO')) {
      console.log(`[Webhook] Triage NO: Message ignored.`);
      return;
    }

    // Parse status from YES|Status
    const parts = triageOutput.split('|');
    let status = 'Prospect';
    if (parts.length > 1) {
      const parsed = parts[1].trim();
      if (parsed.toLowerCase().includes('lead')) status = 'Leads';
      if (parsed.toLowerCase().includes('handoff') || parsed.toLowerCase().includes('human')) status = 'Handoff to human';
    }

    console.log(`[Webhook] Triage YES. Status: ${status}. Waking up Ava...`);


    // FETCH RAG MEMORY
    let ragContext = "";
    const memoryDir = path.join(process.cwd(), 'data', 'memory');
    if (fs.existsSync(memoryDir)) {
      const files = fs.readdirSync(memoryDir);
      for (const file of files) {
        if (file.endsWith('.md') || file.endsWith('.txt')) {
          ragContext += `
--- Document: ${file} ---
`;
          ragContext += fs.readFileSync(path.join(memoryDir, file), 'utf8');
        }
      }
    }


    // FETCH CHAT HISTORY FROM CRM
    let chatHistory = "";
    const crmFile = path.join(process.cwd(), 'data', 'leads.json');
    let phoneNumber = remoteJid.split('@')[0];
    if (phoneNumber.includes(':')) phoneNumber = phoneNumber.split(':')[0];

    if (fs.existsSync(crmFile)) {
      try {
        const leads = JSON.parse(fs.readFileSync(crmFile, 'utf8'));
        const userLeads = leads.filter((l: any) => l.phone === phoneNumber);
        if (userLeads.length > 0) {
          chatHistory = "PREVIOUS CONVERSATION HISTORY:\n";
          // Get last 5 interactions to avoid token limits
          const recent = userLeads.slice(-5);
          for (const interaction of recent) {
            if (interaction.userMessage) chatHistory += `Client: "${interaction.userMessage}"\n`;
            if (interaction.agentReply) chatHistory += `Ava: "${interaction.agentReply}"\n`;
          }
          chatHistory += "\n";
        }
      } catch (e) {
        console.error('Failed to read chat history', e);
      }
    }

    // Wake up Ava using /api/execute
    const replyTask = `You are talking directly to a potential client on WhatsApp. Their name is ${pushName || 'Client'}. They just asked about Mission Control. Provide a brief, professional, and friendly response. If they asked for a quote, give pricing. If they asked a general question, explain what it is. If they want a human, say you'll connect them. Do not use XML tags or markdown headers. Keep it concise.

${chatHistory}CURRENT CLIENT MESSAGE: "${safeText}"`;


    const replyRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({
        command: replyTask,
        agentName: 'Ava',
        clearSession: true,
        systemPrompt: `You are Ava, Communications Manager. You handle WhatsApp inquiries about Mission Control. Use the provided Knowledge Base strictly to answer questions. If they speak Indonesian, reply in Indonesian. Keep it concise.\n\nKNOWLEDGE BASE:\n${ragContext}`
      })
    });

    const replyData = await replyRes.json();
    const replyText = replyData.output || "Halo! Terima kasih telah menghubungi kami. Tim kami akan segera merespons pesan Anda.";
    
    console.log(`[Webhook] Ava drafted response: ${replyText}`);

    // LOG TO CRM
    try {
      let phoneNumber = remoteJid.split('@')[0];
      if (phoneNumber.includes(':')) phoneNumber = phoneNumber.split(':')[0];
      
      await fetch('http://localhost:3000/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
        body: JSON.stringify({
          name: pushName,
          phone: phoneNumber,
          topic: 'Mission Control Inquiry',
          status: status,
          userMessage: safeText,
          agentReply: replyText
        })
      });
      console.log('[Webhook] Lead successfully logged to CRM with chat history.');
    } catch (e) {
      console.error('[Webhook] Failed to log lead to CRM', e);
    }

    // ----- PHASE 3: HUMAN-LIKE DELAY & TYPING INDICATOR -----
    
    await fetch('http://localhost:3001/api/wa/presence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({ jid: remoteJid, state: 'composing' })
    });

    const typingMs = Math.min(replyText.length * 50, 10000) + (Math.random() * 2000); 
    console.log(`[Webhook] Simulating human typing for ${Math.round(typingMs/1000)} seconds...`);
    
    await new Promise(resolve => setTimeout(resolve, typingMs));

    await fetch('http://localhost:3001/api/wa/presence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({ jid: remoteJid, state: 'paused' })
    });

    // Send actual message
    await fetch('http://localhost:3001/api/wa/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({
        jid: remoteJid,
        text: replyText
      })
    });

    console.log(`[Webhook] Successfully sent Ava's reply to ${remoteJid}`);

  } catch (error: any) {
    console.error('[Webhook] Error processing WhatsApp message:', error.message);
  }
}
