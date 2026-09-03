const fs = require('fs');
let content = fs.readFileSync('src/lib/agentExecutor.ts', 'utf8');

// 1. Update initial state
content = content.replace(
  "setMessages((prev: any) => [...prev, { sender: agentName, text: 'Processing...', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);",
  "setMessages((prev: any) => [...prev, { sender: agentName, text: 'Processing...', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);\n  setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'working', currentMessage: 'Thinking...' } : a));"
);

// 2. Update success state
const oldSuccess = "setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering' } : a));";
const newSuccess = `setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: result } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: undefined } : a));
    }, 6000);`;
content = content.replace(oldSuccess, newSuccess);

// 3. Update error state
const oldError = "setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering' } : a));";
const newError = `setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: 'Error...' } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: undefined } : a));
    }, 6000);`;
content = content.replace(oldError, newError);

fs.writeFileSync('src/lib/agentExecutor.ts', content);
console.log("Updated agentExecutor with speech bubbles");
