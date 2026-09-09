import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Capture the big block I just added, and the setMessages line, and swap them.
# The code currently looks like:
#       let isTask = false;
#       let suggestedAssignee = agentName;
#       try { ... await fetch ... } catch (err) { ... }
#       
#       // Always append the user's message to the chat
#       setMessages(prev => [...prev, { sender: 'User', text: taskText, recipient: agentName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);

find_str = """      let isTask = false;
      let suggestedAssignee = agentName;
      
      try {
        const triageRes = await fetch('/api/triage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: taskText })
        });
        if (triageRes.ok) {
          const triageData = await triageRes.json();
          isTask = triageData.isTask;
          if (triageData.assignee && agentName === 'Leo') {
             // If user just talked to Leo, let the triage system hint at who should actually get the task visually
             suggestedAssignee = triageData.assignee;
          }
        }
      } catch (err) {
         console.error('Triage failed', err);
         isTask = taskText.length > 15; // fallback
      }

      // Always append the user's message to the chat
      setMessages(prev => [...prev, { sender: 'User', text: taskText, recipient: agentName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);"""


replace_str = """      // Always append the user's message to the chat IMMEDIATELY before awaiting triage
      setMessages(prev => [...prev, { sender: 'User', text: taskText, recipient: agentName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);

      let isTask = false;
      let suggestedAssignee = agentName;
      
      try {
        const triageRes = await fetch('/api/triage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: taskText })
        });
        if (triageRes.ok) {
          const triageData = await triageRes.json();
          isTask = triageData.isTask;
          if (triageData.assignee && agentName === 'Leo') {
             suggestedAssignee = triageData.assignee;
          }
        }
      } catch (err) {
         console.error('Triage failed', err);
         isTask = taskText.length > 15; // fallback
      }"""

content = content.replace(find_str, replace_str)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
