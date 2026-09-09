import re

with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

# For Triage
triage_old = """    const triageRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        command: triagePrompt,
        agentName: 'Leo',
        clearSession: true
      })
    });"""

triage_new = """    const triageRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        command: triagePrompt,
        agentName: 'Leo',
        clearSession: true,
        chatOnly: true // SECURITY FIX: Prevent WhatsApp prompt injection
      })
    });"""

# For Ava
ava_old = """    const replyRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        command: replyTask,
        agentName: 'Ava',
        clearSession: true,
        systemPrompt: `You are Ava, the Communications Manager for Mission Control.\\n\\nBelow is the official product documentation (PRD) you MUST memorize and use to answer questions:\\n\\n---\\n${ragContext}\\n---\\n\\nOnly use facts from this document.`
      })
    });"""

ava_new = """    const replyRes = await fetch('http://localhost:3000/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        command: replyTask,
        agentName: 'Ava',
        clearSession: true,
        chatOnly: true, // SECURITY FIX: Prevent WhatsApp prompt injection
        systemPrompt: `You are Ava, the Communications Manager for Mission Control.\\n\\nBelow is the official product documentation (PRD) you MUST memorize and use to answer questions:\\n\\n---\\n${ragContext}\\n---\\n\\nOnly use facts from this document.`
      })
    });"""

content = content.replace(triage_old, triage_new)
content = content.replace(ava_old, ava_new)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
