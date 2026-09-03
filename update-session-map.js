const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const searchState = `  const [officeMessages, setOfficeMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System', text: 'Welcome to the Agentic Office. Submit your tasks here to have the team execute them.', time: '11:30 AM' },
  ]);`;

const replaceState = `  const [sessions, setSessions] = useState<Record<string, Array<{ sender: string; text: string; time: string }>>>({
    'default-session': [{ sender: 'System', text: 'Welcome to the Agentic Office. Submit your tasks here to have the team execute them.', time: '11:30 AM' }]
  });`;

content = content.replace(searchState, replaceState);

const searchViewCall = `messages={officeMessages} setMessages={setOfficeMessages}`;
const replaceViewCall = `messages={sessions[sessionId] || []} setMessages={(newMsgs: any) => {
              if (typeof newMsgs === 'function') {
                setSessions(prev => ({ ...prev, [sessionId]: newMsgs(prev[sessionId] || []) }));
              } else {
                setSessions(prev => ({ ...prev, [sessionId]: newMsgs }));
              }
            }}`;

content = content.replace(searchViewCall, replaceViewCall);

const searchHandle = `    if (msgLower.startsWith('/session ')) {
      const newSession = msgLower.split(' ')[1].trim();
      setSessionId(newSession);
      setMessages([{ sender: 'System', text: \`Switched to session: \${newSession}\`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      setInputText('');
      return;
    }`;

const replaceHandle = `    if (msgLower.startsWith('/session ')) {
      const newSession = msgLower.split(' ')[1].trim();
      setSessionId(newSession);
      
      // If it's a new session, initialize it
      setMessages((prev: any) => {
        if (!prev || prev.length === 0) {
          return [{ sender: 'System', text: \`Switched to session: \${newSession}\`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }];
        }
        return prev;
      });
      
      setInputText('');
      return;
    }`;

content = content.replace(searchHandle, replaceHandle);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated session history map");
