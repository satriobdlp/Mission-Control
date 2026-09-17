import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Update AgentChatInterface definition to accept availableSessions
old_aci_def = """  directTarget: string;
  setDirectTarget: (target: string) => void;
}) => {"""
new_aci_def = """  directTarget: string;
  setDirectTarget: (target: string) => void;
  availableSessions?: string[];
}) => {"""
content = content.replace(old_aci_def, new_aci_def)

# 2. Update destructured props
old_aci_destruct = """  directTarget,
  setDirectTarget
}: {"""
new_aci_destruct = """  directTarget,
  setDirectTarget,
  availableSessions = []
}: {"""
content = content.replace(old_aci_destruct, new_aci_destruct)

# 3. Add /sessions command to handleSendMessage
old_session_cmd = """    // Simple session management
    if (msgLower.startsWith('/session ')) {"""
new_session_cmd = """    // Simple session management
    if (msgLower === '/session' || msgLower === '/sessions') {
      setMessages(prev => [...prev, { 
        sender: 'System', 
        text: `Available sessions:\n${availableSessions.map(s => `- ${s}`).join('\n')}\n\nType /session <name> to switch.`, 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }]);
      setInputText('');
      return;
    }
    if (msgLower.startsWith('/session ')) {"""
content = content.replace(old_session_cmd, new_session_cmd)

# 4. Pass availableSessions from MissionControl
old_aci_render = """            directTarget={directTarget} setDirectTarget={setDirectTarget}
          />"""
new_aci_render = """            directTarget={directTarget} setDirectTarget={setDirectTarget}
            availableSessions={Object.keys(sessions)}
          />"""
content = content.replace(old_aci_render, new_aci_render)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
