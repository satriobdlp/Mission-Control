import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Find the user's setMessages and move it UP before the fetch
# In the original code, it looks like:
#       let isTask = false; ...
#       try { ... fetch ... }
#       setMessages((prev: any) => [...prev, { sender: 'User', text: taskText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);

find_str = """      } catch (err) {
         console.error('Triage failed', err);
         isTask = taskText.length > 15; // fallback
      }

      setMessages((prev: any) => [...prev, { sender: 'User', text: taskText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);"""

replace_str = """      // Optimistically add user message instantly so UI feels responsive
      setMessages((prev: any) => [...prev, { sender: 'User', text: taskText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);

      } catch (err) {
         console.error('Triage failed', err);
         isTask = taskText.length > 15; // fallback
      }"""

content = content.replace(find_str, replace_str)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
