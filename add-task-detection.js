const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const isTaskRequestFunc = `
const isTaskRequest = (text: string) => {
  const lower = text.toLowerCase();
  
  if (lower.length < 20 && (lower.includes('up?') || lower.includes('hello') || lower.includes('hi') || lower.startsWith('are you'))) {
    return false;
  }

  const actionVerbs = ['create', 'make', 'build', 'write', 'add', 'fix', 'update', 'change', 'delete', 'remove', 'implement', 'refactor', 'setup', 'generate', 'can you', 'could you', 'please'];
  
  for (const verb of actionVerbs) {
    if (lower.startsWith(verb) || 
        lower.startsWith(\`can you \${verb}\`) || 
        lower.startsWith(\`please \${verb}\`) ||
        lower.startsWith(\`could you \${verb}\`) ||
        lower.startsWith(\`i need you to \${verb}\`)) {
      return true;
    }
  }

  if (actionVerbs.some(verb => lower.includes(verb)) && lower.length > 25) {
      return true;
  }

  return false;
};
`;

const oldAssign = `  const assignTaskToAgent = (agentName: string, taskText: string) => {
    const initials = agentMap[agentName] || 'X';
    const newTask: Task = {
      id: Date.now().toString(),
      title: taskText,
      description: \`Assigned from Office chat\`,
      status: 'in-progress',
      tag: 'Office',
      assignee: initials,
      createdAt: Date.now(),
    };
    setTasks([...tasks, newTask]);
    setMessages(prev => [...prev, { sender: 'System', text: \`✓ Task assigned to \${agentName}: "\${taskText}"\`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setAgents(prev => prev.map(a => a.name === agentName ? { ...a, status: 'working' } : a));
    executeAgentCommand(agentName, taskText, setMessages, setAgents, agents);
  };`;

const newAssign = `  const assignTaskToAgent = (agentName: string, taskText: string) => {
    const initials = agentMap[agentName] || 'X';
    
    const isTask = isTaskRequest(taskText);
    
    if (isTask) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: taskText,
        description: \`Assigned from Office chat\`,
        status: 'in-progress',
        tag: 'Office',
        assignee: initials,
        createdAt: Date.now(),
      };
      setTasks([...tasks, newTask]);
      setMessages(prev => [...prev, { sender: 'System', text: \`✓ Task assigned to \${agentName}: "\${taskText}"\`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }
    
    setAgents(prev => prev.map(a => a.name === agentName ? { ...a, status: 'working' } : a));
    executeAgentCommand(agentName, taskText, setMessages, setAgents, agents);
  };`;

// Insert isTaskRequest above OfficeView
content = content.replace('const OfficeView =', isTaskRequestFunc + '\nconst OfficeView =');
content = content.replace(oldAssign, newAssign);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated task detection");
