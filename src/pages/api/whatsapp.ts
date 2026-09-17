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
    
    // Phase 1: Ava acts as the Triage/Orchestrator for the Comms Team
    const triagePrompt = `You are Ava, the Communications Team Leader. Your job is to classify incoming WhatsApp messages. 
Does this message ask ANY question or mention ANY detail regarding 'Mission Control' (including pricing, costs, system requirements, features, bugs, general info, or asking to speak to a human)? 
If NO (completely unrelated/spam), output exactly: NO
If YES (related to Mission Control), output YES followed by a pipe '|' and exactly one of these statuses based on intent: 
- 'Sales' (asking for price/cost/quote, general features, what is it)
- 'Support' (asking for technical help, bug reports, system requirements)
- 'Human' (explicitly asking to speak to a real person)
Example output: YES|Sales
Message: "${safeText}"`;
    
    const triageRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({
        command: triagePrompt,
        agentName: 'Ava',
        clearSession: true,
        systemPrompt: "You are Ava, a strict classifier. Respond ONLY in the requested format."
      })
    });
    
    const triageData = await triageRes.json();
    const triageOutput = (triageData.output || '').trim();
    
    // Push UI Live Activity
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: 'Ava', text: `Analyzing incoming WhatsApp message from ${pushName || remoteJid}...`, type: 'activity' })
    }).catch(()=>{});
    
    if (triageOutput.toUpperCase().startsWith('NO')) {
      console.log(`[Webhook] Ava Triage NO: Message ignored as spam or unrelated.`);
      fetch('http://localhost:3000/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName: 'Ava', text: `Classified as Spam or Unrelated. Ignoring message.`, type: 'activity' })
      }).catch(()=>{});
      return;
    }

    // Parse status from YES|Status
    const parts = triageOutput.split('|');
    let status = 'Sales';
    if (parts.length > 1) {
      const parsed = parts[1].trim();
      if (parsed.toLowerCase().includes('support')) status = 'Support';
      if (parsed.toLowerCase().includes('human')) status = 'Human';
    }

    let delegateAgent = 'Nora'; // Default for Sales
    if (status === 'Support') delegateAgent = 'Kai';
    
    console.log(`[Webhook] Ava Triage YES. Status: ${status}. Ava is delegating the reply to ${delegateAgent}...`);
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: 'Ava', text: `Classified as ${status}. Delegating reply to ${delegateAgent}.`, type: 'delegated' })
    }).catch(()=>{});

    // FETCH RAG MEMORY
    let ragContext = "";
    const memoryDir = path.join(process.cwd(), 'data', 'memory');
    if (fs.existsSync(memoryDir)) {
      const files = fs.readdirSync(memoryDir);
      for (const file of files) {
        if (file.endsWith('.md') || file.endsWith('.txt')) {
          ragContext += `\n--- Document: ${file} ---\n`;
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
          const recent = userLeads.slice(-5);
          for (const interaction of recent) {
            if (interaction.userMessage) chatHistory += `Client: "${interaction.userMessage}"\n`;
            if (interaction.agentReply) chatHistory += `Agent: "${interaction.agentReply}"\n`;
          }
          chatHistory += "\n";
        }
      } catch (e) {
        console.error('Failed to read chat history', e);
      }
    }

    // Phase 2: Delegated Agent drafts the response
    const replyTask = `You are talking directly to a potential client on WhatsApp. Their name is ${pushName || 'Client'}. They just asked about Mission Control. Provide a brief, professional, and friendly response. If they asked for a quote, give pricing. If they asked a general question, explain what it is. If they want a human, say you'll connect them. Do not use XML tags or markdown headers. Keep it concise.

${chatHistory}CURRENT CLIENT MESSAGE: "${safeText}"`;

    let systemPrompt = `You are ${delegateAgent}, a member of the Comms Team. You handle WhatsApp inquiries about Mission Control. Use the provided Knowledge Base strictly to answer questions. If they speak Indonesian, reply in Indonesian. Keep it concise.\n\nKNOWLEDGE BASE:\n${ragContext}`;
    
    if (delegateAgent === 'Kai') {
       systemPrompt = `You are Kai, the Support Specialist. You handle technical support and troubleshooting for Mission Control on WhatsApp. Use the provided Knowledge Base strictly to answer questions. Be patient, clear, and helpful. If they speak Indonesian, reply in Indonesian. Keep it concise.\n\nKNOWLEDGE BASE:\n${ragContext}`;
    } else if (delegateAgent === 'Nora') {
       systemPrompt = `You are Nora, the Social Media and Sales Specialist. You handle sales, leads, and general inquiries for Mission Control on WhatsApp. Be persuasive, friendly, and informative. Use the provided Knowledge Base strictly to answer questions. If they speak Indonesian, reply in Indonesian. Keep it concise.\n\nKNOWLEDGE BASE:\n${ragContext}`;
    }

    const replyRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
      body: JSON.stringify({
        command: replyTask,
        agentName: delegateAgent,
        clearSession: true,
        systemPrompt: systemPrompt
      })
    });

    const replyData = await replyRes.json();
    const replyText = replyData.output || "Halo! Terima kasih telah menghubungi kami. Tim kami akan segera merespons pesan Anda.";
    
    console.log(`[Webhook] ${delegateAgent} drafted response: ${replyText}`);
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: delegateAgent, text: `Drafting WhatsApp reply for ${pushName || remoteJid}...`, type: 'activity' })
    }).catch(()=>{});

    // LOG TO CRM
    try {
      await fetch('http://localhost:3000/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },
        body: JSON.stringify({
          name: pushName,
          phone: phoneNumber,
          topic: 'Mission Control Inquiry',
          status: status === 'Sales' ? 'Prospect' : status,
          userMessage: safeText,
          agentReply: replyText
        })
      });
      console.log(`[Webhook] Lead successfully logged to CRM as handled by ${delegateAgent}.`);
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

    console.log(`[Webhook] Successfully sent ${delegateAgent}'s reply to ${remoteJid}`);
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: delegateAgent, text: `Successfully sent reply to ${pushName || remoteJid}`, type: 'status_change' })
    }).catch(()=>{});

  } catch (error: any) {
    console.error('[Webhook] Error processing WhatsApp message:', error.message);
  }
}

