import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_send = """      if (!inputText.trim()) return;
      setMessages(prev => [...prev, { sender: 'You', text: inputText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      
      const msgLower = inputText.toLowerCase();"""

new_send = """      if (!inputText.trim()) return;
      
      const msgLower = inputText.toLowerCase();"""

content = content.replace(old_send, new_send)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
