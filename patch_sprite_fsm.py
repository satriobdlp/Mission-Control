import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

poll_block = """  // Poll backend for background activities (e.g. WhatsApp webhook triage)
  const lastActivityIds = useRef(new Set<string>());
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch('/api/activities');
        if (res.ok) {
          const acts = await res.json();
          acts.forEach((a: any) => {
            if (!lastActivityIds.current.has(a.id)) {
              lastActivityIds.current.add(a.id);
              if (Date.now() - new Date(a.time).getTime() < 10000) {
                 addLiveActivity(a.agentName, a.text, a.type);
                 
                 // --- SPRITE VISUAL STATE MACHINE LOGIC ---
                 if (a.agentName === 'Ava') {
                   if (a.text.includes('Analyzing')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' ? { ...ag, status: 'working' } : ag));
                   } else if (a.text.includes('Spam') || a.text.includes('Unrelated')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' ? { ...ag, status: 'wandering' } : ag));
                   } else if (a.type === 'delegated') {
                     setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' ? { ...ag, status: 'wandering' } : ag));
                   }
                 } else {
                   // Delegated agents (Kai / Nora)
                   if (a.text.includes('Drafting')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === a.agentName.toLowerCase() ? { ...ag, status: 'working' } : ag));
                   } else if (a.type === 'status_change' && a.text.includes('Successfully sent')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === a.agentName.toLowerCase() ? { ...ag, status: 'idle' } : ag));
                   }
                 }
              }
            }
          });
        }
      } catch (e) {}
    };
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, []);

  // Poll WhatsApp Bridge status to make Ava wander when connected
  useEffect(() => {
    let lastWaStatus = 'disconnected';
    const pollWa = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/wa/status');
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'connected' && lastWaStatus !== 'connected') {
             setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' && ag.status === 'idle' ? { ...ag, status: 'wandering' } : ag));
          } else if (data.status !== 'connected' && lastWaStatus === 'connected') {
             setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' && ag.status === 'wandering' ? { ...ag, status: 'idle' } : ag));
          }
          lastWaStatus = data.status;
        }
      } catch (e) {
          if (lastWaStatus === 'connected') {
             setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' && ag.status === 'wandering' ? { ...ag, status: 'idle' } : ag));
          }
          lastWaStatus = 'disconnected';
      }
    };
    const interval = setInterval(pollWa, 3000);
    pollWa();
    return () => clearInterval(interval);
  }, []);"""

content = content.replace(
"""  // Poll backend for background activities (e.g. WhatsApp webhook triage)
  const lastActivityIds = useRef(new Set<string>());
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch('/api/activities');
        if (res.ok) {
          const acts = await res.json();
          acts.forEach((a: any) => {
            if (!lastActivityIds.current.has(a.id)) {
              lastActivityIds.current.add(a.id);
              // Only add if it's within the last 10 seconds to avoid dumping old history on refresh
              if (Date.now() - new Date(a.time).getTime() < 10000) {
                 addLiveActivity(a.agentName, a.text, a.type);
              }
            }
          });
        }
      } catch (e) {}
    };
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, []);""", poll_block)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
