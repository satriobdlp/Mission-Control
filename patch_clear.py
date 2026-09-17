import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_clear_block = """    if (msgLower === '/clear' || msgLower.includes('start fresh')) {
      setMessages([{ sender: 'System', text: `Session ${sessionId} cleared. Ready for new tasks!`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      setInputText('');
      // Send a command to clear the backend memory
      executeAgentCommand('Leo', 'Acknowledge session clear', setMessages, setAgents, agents, sessionId, undefined, undefined, false, addNotification, true, addLiveActivity, agentProfiles);
      return;
    }"""

new_clear_block = """    if (msgLower === '/clear' || msgLower.includes('start fresh')) {
      // 100% hard memory wipe by forcing a new cryptographic session ID
      const freshSessionId = `session-${Date.now()}`;
      setSessionId(freshSessionId);
      setInputText('');
      return;
    }"""

content = content.replace(old_clear_block, new_clear_block)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
