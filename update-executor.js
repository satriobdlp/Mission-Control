const fs = require('fs');
let content = fs.readFileSync('src/lib/agentExecutor.ts', 'utf8');

const search = `    // Set agent to wandering after finishing the task
    setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: result } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: undefined } : a));
    }, 6000);`;

const replace = `    // Keep agent at the desk while responding
    setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: result } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: undefined } : a));
    }, 6000);`;

content = content.replace(search, replace);

const searchErr = `    setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: 'Error...' } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: undefined } : a));
    }, 6000);`;

const replaceErr = `    setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: 'Error...' } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: undefined } : a));
    }, 6000);`;

content = content.replace(searchErr, replaceErr);

fs.writeFileSync('src/lib/agentExecutor.ts', content);
console.log("Updated agentExecutor.ts");
