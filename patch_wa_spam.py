import re

with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

content = content.replace(
    """    if (triageOutput.toUpperCase().startsWith('NO')) {
      console.log(`[Webhook] Ava Triage NO: Message ignored as spam or unrelated.`);
      return;
    }""",
    """    if (triageOutput.toUpperCase().startsWith('NO')) {
      console.log(`[Webhook] Ava Triage NO: Message ignored as spam or unrelated.`);
      fetch('http://localhost:3000/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName: 'Ava', text: `Classified as Spam or Unrelated. Ignoring message.`, type: 'activity' })
      }).catch(()=>{});
      return;
    }"""
)

content = content.replace(
    """    console.log(`[Webhook] Successfully sent ${delegateAgent}'s reply to ${remoteJid}`);""",
    """    console.log(`[Webhook] Successfully sent ${delegateAgent}'s reply to ${remoteJid}`);
    fetch('http://localhost:3000/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentName: delegateAgent, text: `Successfully sent reply to ${pushName || remoteJid}`, type: 'status_change' })
    }).catch(()=>{});"""
)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
