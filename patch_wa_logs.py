import re

with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

content = content.replace(
    """    const triageOutput = (triageData.output || '').trim();""",
    """    const triageOutput = (triageData.output || '').trim();
    
    // Push UI Live Activity
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: 'Ava', text: `Analyzing incoming WhatsApp message from ${pushName || remoteJid}...`, type: 'activity' })
    }).catch(()=>{});"""
)

content = content.replace(
    """    console.log(`[Webhook] Ava Triage YES. Status: ${status}. Ava is delegating the reply to ${delegateAgent}...`);""",
    """    console.log(`[Webhook] Ava Triage YES. Status: ${status}. Ava is delegating the reply to ${delegateAgent}...`);
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: 'Ava', text: `Classified as ${status}. Delegating reply to ${delegateAgent}.`, type: 'delegated' })
    }).catch(()=>{});"""
)

content = content.replace(
    """    console.log(`[Webhook] ${delegateAgent} drafted response: ${replyText}`);""",
    """    console.log(`[Webhook] ${delegateAgent} drafted response: ${replyText}`);
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: delegateAgent, text: `Drafting WhatsApp reply for ${pushName || remoteJid}...`, type: 'activity' })
    }).catch(()=>{});"""
)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
