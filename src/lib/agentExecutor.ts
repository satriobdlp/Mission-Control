export async function executeAgentCommand(
  agentName: string, 
  taskText: string, 
  setMessages: any, 
  setAgents: any, 
  agents: any, 
  sessionId: string = 'default',
  setTasks?: any,
  taskId?: string,
  isTaskRequestFlag?: boolean,
  addNotification?: (title: string, msg: string, type?: any) => void,
  clearSession: boolean = false,
  onLiveActivity?: (agentName: string, text: string, type: 'activity' | 'comment' | 'status_change' | 'delegated') => void,
  agentProfiles?: Record<string, any>
) {
  const isSubAgent = agentName !== 'Leo';
  const recipientField = isSubAgent ? agentName.toLowerCase() : undefined;

  // Show processing state
  setMessages((prev: any) => [...prev, { sender: agentName, recipient: recipientField, text: 'Processing...', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
  setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'working', currentMessage: 'Thinking...' } : a));
  
  try {
        let finalSystemPrompt = undefined;
    if (agentProfiles && agentProfiles[agentName.toLowerCase()]) {
      const profile = agentProfiles[agentName.toLowerCase()];
      finalSystemPrompt = `${profile.skillset}\n\n${profile.personality}\n\n[CONTEXT: We are running a workplace simulation inside the Mission Control app. For this turn, you are playing the role of ${agentName}. Please fully adopt this persona and answer the user's prompt strictly in character. Do not output any internal thought processes. Do not refer to yourself as Antigravity or an AI assistant, as that breaks the simulation immersion.]`;
    }

    const response = await fetch('/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        command: taskText, 
        agentName, 
        sessionId, 
        taskId, 
        clearSession, 
        systemPrompt: finalSystemPrompt
      })
    });
    
    const data = await response.json();
    const result = data.success ? data.output : `Error: ${data.error}`;
    
    let cleanResult = result;

    // Parse activities
    if (taskId && setTasks) {
      const activities: string[] = [];
      cleanResult = cleanResult.replace(/<ACTIVITY>([\s\S]*?)<\/ACTIVITY>/g, (match: string, text: string) => {
        activities.push(text.trim());
        if (onLiveActivity) onLiveActivity(agentName, text.trim(), 'activity');
        return ''; // hide from main chat if desired, or keep it. Let's hide it from main chat as it goes to Kanban
      });
      
      const comments: string[] = [];
      cleanResult = cleanResult.replace(/<COMMENT>([\s\S]*?)<\/COMMENT>/g, (match: string, text: string) => {
        comments.push(text.trim());
        if (onLiveActivity) onLiveActivity(agentName, text.trim(), 'comment');
        return ''; 
      });

      let statusMatch: string | null = null;
      cleanResult = cleanResult.replace(/<STATUS>(.*?)<\/STATUS>/g, (match: string, status: string) => {
        statusMatch = status.trim().toLowerCase();
        if (onLiveActivity) onLiveActivity(agentName, `Moved task to ${statusMatch}`, 'status_change');
        return ''; 
      });

      // Update the task with parsed data
      if (activities.length > 0 || comments.length > 0 || statusMatch) {
        setTasks((prevTasks: any) => prevTasks.map((t: any) => {
          if (t.id === taskId) {
            if (statusMatch && t.status !== statusMatch && addNotification) {
              addNotification(`${agentName} moved task`, `MC-${taskId.slice(-4)} was moved to ${statusMatch}`, 'success');
            }
            const newActivities = [...(t.activities || [])];
            activities.forEach(a => newActivities.push({ text: a, timestamp: Date.now() }));
            
            const newComments = [...(t.comments || [])];
            comments.forEach(c => newComments.push({ author: agentName, text: c, timestamp: Date.now() }));
            
            return {
              ...t,
              activities: newActivities,
              comments: newComments,
              status: statusMatch ? statusMatch : t.status
            };
          }
          return t;
        }));
      }
    }

    // Parse delegates
    const delegates: { to: string, task: string }[] = [];
    cleanResult = cleanResult.replace(/<DELEGATE to="(.*?)">([\s\S]*?)<\/DELEGATE>/g, (match: string, to: string, task: string) => {
      delegates.push({ to, task: task.trim() });
      if (onLiveActivity) onLiveActivity(agentName, `Delegated task to ${to}: ${task.trim()}`, 'delegated');
      return `[Delegated to ${to}]`;
    });

    cleanResult = cleanResult.trim();

    // Update message with clean result
    setMessages((prev: any) => {
      const updated = [...prev];
      for (let i = updated.length - 1; i >= 0; i--) {
        if (updated[i].sender === agentName && updated[i].text === 'Processing...') {
          updated[i].text = cleanResult || '[Task logged directly to card]';
          break;
        }
      }
      return updated;
    });

    // Automatically move to review if there was no explicit status tag and it's a subtask that just finished
    if (taskId && setTasks && !result.includes('<STATUS>')) {
        setTasks((prevTasks: any) => prevTasks.map((t: any) => {
          if (t.id === taskId) {
            if (t.status !== 'review' && t.status !== 'done' && addNotification) {
              addNotification(`${agentName} finished task`, `MC-${taskId.slice(-4)} is ready for review`, 'success');
            }
            return { ...t, status: 'review' };
          }
          return t;
        }));
    }

    // Trigger sub-agents concurrently
    delegates.forEach(d => {
       // Add a system log
       setMessages((prev: any) => [...prev, { sender: 'Leo', recipient: d.to.toLowerCase(), text: `Leo assign ${d.to}: ${d.task}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
       
       if (addNotification) {
         addNotification(`Delegated task to ${d.to}`, d.task, 'agent');
       }
       
       // Create a new task for the delegate
       let newTaskId: string | undefined = undefined;
       if (setTasks && (taskId || isTaskRequestFlag)) {
         newTaskId = Date.now().toString() + Math.floor(Math.random()*1000); // ensure uniqueness if multiple spawned
         setTasks((prevTasks: any) => [
           ...prevTasks, 
           {
             id: newTaskId,
             title: d.task,
             description: `Delegated by Leo`,
             status: 'in-progress',
             tag: 'Office',
             assignee: d.to.substring(0, 2).toUpperCase(),
             createdAt: Date.now(),
             deadline: Date.now() + 7 * 24 * 60 * 60 * 1000,
             activities: [],
             comments: []
           }
         ]);
       }

       executeAgentCommand(d.to, d.task, setMessages, setAgents, agents, sessionId, setTasks, newTaskId, true, addNotification, false, onLiveActivity, agentProfiles);
    });
    
    // Keep agent at the desk while responding
    setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, currentMessage: "Done!" } : a));
    setTimeout(() => {
      setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: undefined } : a));
    }, 3000);
    
  } catch (err) {
    console.error(err);
    setMessages((prev: any) => {
      const updated = [...prev];
      for (let i = updated.length - 1; i >= 0; i--) {
        if (updated[i].sender === agentName && updated[i].text === 'Processing...') {
          updated[i].text = 'Error executing command.';
          break;
        }
      }
      return updated;
    });
    setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering' } : a));
  }
}
