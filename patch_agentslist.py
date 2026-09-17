import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_list = """  const agentsList = [
    { id: 'leo', name: 'Leo', role: 'The Orchestrator', desc: 'Delegates tasks, plans architecture, and manages the team.', defaultModel: 'gemini-3.1-pro-high' },
    { id: 'alex', name: 'Alex', role: 'The Developer', desc: 'Writes code, builds features, and fixes bugs.', defaultModel: 'claude-opus-4-6-thinking' },
    { id: 'mia', name: 'Mia', role: 'The Designer', desc: 'Creates UI/UX layouts and visual assets.', defaultModel: 'claude-sonnet-4-6' },
    { id: 'sam', name: 'Sam', role: 'The Strategist', desc: 'Conducts research and analyzes data.', defaultModel: 'gpt-oss-120b-medium' },
    { id: 'triage', name: 'WhatsApp Triage', role: 'Fast Router', desc: 'Instantly replies to incoming WhatsApp messages.', defaultModel: 'gemini-3.8-flash-high' }
  ];"""

new_list = """  const agentsList = [
    { id: 'leo', name: 'Leo', role: 'The Orchestrator', desc: 'Delegates tasks, plans architecture, and manages the team.', defaultModel: 'gemini-3.1-pro-high' },
    { id: 'alex', name: 'Alex', role: 'The Developer', desc: 'Writes code, builds features, and fixes bugs.', defaultModel: 'claude-opus-4-6-thinking' },
    { id: 'mia', name: 'Mia', role: 'The Designer', desc: 'Creates UI/UX layouts and visual assets.', defaultModel: 'claude-sonnet-4-6' },
    { id: 'sam', name: 'Sam', role: 'The Strategist', desc: 'Conducts research and analyzes data.', defaultModel: 'gpt-oss-120b-medium' },
    { id: 'ava', name: 'Ava', role: 'Comms Leader', desc: 'Manages internal and external communications.', defaultModel: 'gemini-3.8-flash-high' },
    { id: 'kai', name: 'Kai', role: 'Support', desc: 'Handles customer support and inquiries.', defaultModel: 'gemini-3.8-flash' },
    { id: 'nora', name: 'Nora', role: 'Social Media', desc: 'Manages social channels and content distribution.', defaultModel: 'gemini-3.8-flash' },
    { id: 'triage', name: 'WhatsApp Triage', role: 'Fast Router', desc: 'Instantly replies to incoming WhatsApp messages.', defaultModel: 'gemini-3.8-flash-high' }
  ];"""

content = content.replace(old_list, new_list)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
