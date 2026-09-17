import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

poll_block = """  // Update current time every second for live recalculation
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Poll backend for background activities (e.g. WhatsApp webhook triage)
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
  }, []);"""

content = content.replace(
"""  // Update current time every second for live recalculation
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);""", poll_block)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
