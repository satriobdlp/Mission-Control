import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Create AgentsConfigView
agents_config_code = """
const AgentsConfigView = () => {
  const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
  const [statusMsg, setStatusMsg] = useState('');

  const agentsList = [
    { id: 'leo', name: 'Leo', role: 'The Orchestrator', desc: 'Delegates tasks, plans architecture, and manages the team.', defaultModel: 'gemini-2.5-pro' },
    { id: 'alex', name: 'Alex', role: 'The Developer', desc: 'Writes code, builds features, and fixes bugs.', defaultModel: 'claude-3-opus-20240229' },
    { id: 'mia', name: 'Mia', role: 'The Designer', desc: 'Creates UI/UX layouts and visual assets.', defaultModel: 'gemini-2.5-flash' },
    { id: 'sam', name: 'Sam', role: 'The Strategist', desc: 'Conducts research and analyzes data.', defaultModel: 'gpt-4o' },
    { id: 'triage', name: 'WhatsApp Triage', role: 'Fast Router', desc: 'Instantly replies to incoming WhatsApp messages.', defaultModel: 'gemini-2.5-flash' }
  ];

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(data => {
      if (data.agentsConfig) setAgentsConfig(data.agentsConfig);
    });
  }, []);

  const handleUpdate = (id: string, field: 'provider' | 'model', value: string) => {
    setAgentsConfig(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { provider: 'gemini', model: '' }),
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    setStatusMsg('Saving...');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentsConfig })
      });
      if (res.ok) {
        setStatusMsg('Successfully saved engine configurations.');
        setTimeout(() => setStatusMsg(''), 3000);
      } else {
        setStatusMsg('Error saving configurations.');
      }
    } catch {
      setStatusMsg('Network error while saving.');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8 text-[#e0d8c4]">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2 tracking-tight">Agent Engine Allocator</h1>
        <p className="text-[#8a7c60] text-sm">Assign specific AI providers and models to individual agents in your organization.</p>
      </header>

      <div className="space-y-4">
        {agentsList.map(agent => {
          const conf = agentsConfig[agent.id] || { provider: 'gemini', model: agent.defaultModel };
          return (
            <div key={agent.id} className="bg-[#121110] border border-[#2a2620] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors hover:border-[#3d3730]">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-1">
                  <h3 className="text-lg font-bold text-[#e8b040]">{agent.name}</h3>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-[#8a7c60] bg-[#1c1815] px-2 py-0.5 rounded border border-[#2a2620]">{agent.role}</span>
                </div>
                <p className="text-sm text-[#8a7c60]">{agent.desc}</p>
              </div>

              <div className="flex items-center space-x-4 w-full md:w-auto">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Provider</label>
                  <select 
                    value={conf.provider} 
                    onChange={e => handleUpdate(agent.id, 'provider', e.target.value)}
                    className="w-32 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040]"
                  >
                    <option value="gemini">Gemini</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="openai">OpenAI</option>
                  </select>
                </div>
                
                <div className="flex flex-col space-y-1 flex-1 md:w-48">
                  <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Model ID</label>
                  <input 
                    type="text" 
                    value={conf.model} 
                    onChange={e => handleUpdate(agent.id, 'model', e.target.value)}
                    placeholder={agent.defaultModel}
                    className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] font-mono"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between pt-6 border-t border-[#2a2620]">
        <p className={`text-sm ${statusMsg.includes('Success') ? 'text-[#8aac5a]' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
        <button 
          onClick={handleSave}
          className="bg-[#e8b040] hover:brightness-110 text-[#0c0a08] px-8 py-2 rounded-md text-sm font-bold transition-colors shadow-lg"
        >
          Save Allocations
        </button>
      </div>
    </div>
  );
};
"""

# Insert the component before SettingsView
settings_idx = content.find("const SettingsView =")
content = content[:settings_idx] + agents_config_code + "\n" + content[settings_idx:]

# Replace the "Agents" view placeholder with <AgentsConfigView />
old_placeholder = """          ) : currentView === 'agents' ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-xl text-[#8c8266] italic">Placeholder for Agents view</p>
            </div>"""
new_placeholder = """          ) : currentView === 'agents' ? (
            <AgentsConfigView />"""
content = content.replace(old_placeholder, new_placeholder)

# If currentView === 'agents' doesn't exist yet, it falls into the else block. Let's find the else block instead.
# `) : currentView === 'memory' ? (`
# `  <MemoryView />`
# `) : (`

old_else = """          ) : currentView === 'memory' ? (
            <MemoryView />
          ) : ("""
new_else = """          ) : currentView === 'memory' ? (
            <MemoryView />
          ) : currentView === 'agents' ? (
            <AgentsConfigView />
          ) : ("""

if old_placeholder in content:
    pass # already replaced above
else:
    content = content.replace(old_else, new_else)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
