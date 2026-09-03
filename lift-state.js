const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// Lift state to MissionControl
const oldMissionControlStart = `  const [tasks, setTasks] = useState<Task[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(true);`;

const newMissionControlStart = `  const [tasks, setTasks] = useState<Task[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // Office View State (Lifted for persistence)
  const [officeMessages, setOfficeMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System', text: 'Welcome to the Agentic Office. Submit your tasks here to have the team execute them.', time: '11:30 AM' },
  ]);
  const [officeInputText, setOfficeInputText] = useState('');
  const [officeAgents, setOfficeAgents] = useState<Agent[]>([
    { id: 'leo', name: 'Leo', avatar: <AgentAvatar type="alex" />, desk: { col: 2, row: 1 }, status: 'idle', skin: '#e8b98a', hair: '#3a2a20', shirt: '#e0674b', seed: 0.0 },
  ]);
  const [sessionId, setSessionId] = useState<string>('default-session');
`;

content = content.replace(oldMissionControlStart, newMissionControlStart);

// Update OfficeView signature
const oldOfficeView = `const OfficeView = ({ tasks, setTasks }: { tasks: Task[]; setTasks: (tasks: Task[]) => void }) => {
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System', text: 'Welcome to the Agentic Office. Submit your tasks here to have the team execute them.', time: '11:30 AM' },
  ]);
  const [inputText, setInputText] = useState('');
  const agentMap: { [key: string]: string } = { 'Leo': 'L' };
  const [agents, setAgents] = useState<Agent[]>([
    { id: 'leo', name: 'Leo', avatar: <AgentAvatar type="alex" />, desk: { col: 2, row: 1 }, status: 'idle', skin: '#e8b98a', hair: '#3a2a20', shirt: '#e0674b', seed: 0.0 },
  ]);`;

const newOfficeView = `const OfficeView = ({ 
  tasks, setTasks, 
  messages, setMessages, 
  inputText, setInputText, 
  agents, setAgents,
  sessionId, setSessionId
}: { 
  tasks: Task[]; setTasks: (tasks: Task[]) => void;
  messages: Array<{ sender: string; text: string; time: string }>;
  setMessages: any;
  inputText: string;
  setInputText: any;
  agents: Agent[];
  setAgents: any;
  sessionId: string;
  setSessionId: any;
}) => {
  const agentMap: { [key: string]: string } = { 'Leo': 'L' };`;

content = content.replace(oldOfficeView, newOfficeView);

// Update OfficeView call inside MissionControl
const oldOfficeViewCall = `<OfficeView tasks={tasks} setTasks={setTasks} />`;
const newOfficeViewCall = `<OfficeView 
            tasks={tasks} setTasks={setTasks} 
            messages={officeMessages} setMessages={setOfficeMessages}
            inputText={officeInputText} setInputText={setOfficeInputText}
            agents={officeAgents} setAgents={setOfficeAgents}
            sessionId={sessionId} setSessionId={setSessionId}
          />`;

content = content.replace(oldOfficeViewCall, newOfficeViewCall);

// Modify handleSendMessage to support /sessions
const oldHandle = `    const msgLower = inputText.toLowerCase();
    let targetAgent: string | null = null;
    let taskText = inputText;`;

const newHandle = `    const msgLower = inputText.toLowerCase();
    
    // Simple session management
    if (msgLower.startsWith('/session ')) {
      const newSession = msgLower.split(' ')[1].trim();
      setSessionId(newSession);
      setMessages([{ sender: 'System', text: \`Switched to session: \${newSession}\`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      setInputText('');
      return;
    }
    if (msgLower === '/clear') {
      setMessages([{ sender: 'System', text: \`Session \${sessionId} cleared.\`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      setInputText('');
      return;
    }
    
    let targetAgent: string | null = null;
    let taskText = inputText;`;

content = content.replace(oldHandle, newHandle);

// Update executeAgentCommand call to pass sessionId
const oldExecuteCall = `executeAgentCommand(agentName, taskText, setMessages, setAgents, agents);`;
const newExecuteCall = `executeAgentCommand(agentName, taskText, setMessages, setAgents, agents, sessionId);`;

content = content.replace(oldExecuteCall, newExecuteCall);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated index.tsx with session logic");
