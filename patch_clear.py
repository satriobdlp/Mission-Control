import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_clear = """      if (msgLower === '/clear' || msgLower.includes('start fresh')) {
        setMessages([{ sender: 'System', text: `Session ${sessionId} cleared. Ready for new tasks!`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        setInputText('');
        // Send a command to clear the backend memory
        executeAgentCommand('Leo', 'Acknowledge session clear', setMessages, setAgents, agents, sessionId, undefined, undefined, false, addNotification, true, addLiveActivity, agentProfiles);
        return;
      }"""

new_clear = """      if (msgLower === '/clear' || msgLower.includes('start fresh')) {
        const freshSessionId = `session-${Date.now()}`;
        setSessionId(freshSessionId);
        setMessages([{ sender: 'System', text: `Memory wiped. Initialized clean slate (${freshSessionId}). Ready for new tasks!`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        setInputText('');
        
        // Let Leo acknowledge the new fresh brain
        executeAgentCommand('Leo', 'Acknowledge that we have just wiped our memory and are starting completely fresh.', setMessages, setAgents, agents, freshSessionId, undefined, undefined, false, addNotification, true, addLiveActivity, agentProfiles);
        return;
      }"""

content = content.replace(old_clear, new_clear)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
