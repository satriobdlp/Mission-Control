import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Inject the providerModels dictionary inside AgentsConfigView
old_state = """  const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
  const [availableProviders, setAvailableProviders] = useState<{id: string, name: string}[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  const agentsList = ["""

new_state = """  const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
  const [availableProviders, setAvailableProviders] = useState<{id: string, name: string}[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  const providerModels: Record<string, {id: string, name: string}[]> = {
    gemini: [
      { id: 'gemini-3.1-pro-high', name: 'Gemini 3.1 Pro (High)' },
      { id: 'gemini-3.8-flash-high', name: 'Gemini 3.8 Flash' },
      { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6 (Thinking)' },
      { id: 'claude-opus-4-6-thinking', name: 'Claude Opus 4.6 (Thinking)' },
      { id: 'gpt-oss-120b-medium', name: 'GPT-OSS 120B (Medium)' },
      { id: 'gemini-3.1-pro-low', name: 'Gemini 3.1 Pro (Low)' },
    ],
    gemini_studio: [
      { id: 'gemini-1.5-pro-latest', name: 'Gemini 1.5 Pro' },
      { id: 'gemini-1.5-flash-latest', name: 'Gemini 1.5 Flash' },
      { id: 'gemini-1.0-pro', name: 'Gemini 1.0 Pro' }
    ],
    anthropic: [
      { id: 'claude-3-5-sonnet-20240620', name: 'Claude 3.5 Sonnet' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku' }
    ],
    openai: [
      { id: 'gpt-4o', name: 'GPT-4o' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
    ]
  };

  const agentsList = ["""

content = content.replace(old_state, new_state)

# 2. Update handleUpdate to auto-select the first model when provider changes
old_handle = """  const handleUpdate = (id: string, field: 'provider' | 'model', value: string) => {
    setAgentsConfig(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { provider: 'gemini', model: '' }),
        [field]: value
      }
    }));
  };"""

new_handle = """  const handleUpdate = (id: string, field: 'provider' | 'model', value: string) => {
    setAgentsConfig(prev => {
      const current = prev[id] || { provider: 'gemini', model: '' };
      const nextProvider = field === 'provider' ? value : current.provider;
      const nextModel = field === 'provider' ? providerModels[value]?.[0]?.id : value;
      
      return {
        ...prev,
        [id]: {
          provider: nextProvider,
          model: nextModel
        }
      };
    });
  };"""

content = content.replace(old_handle, new_handle)


# 3. Change the text input to a select dropdown
old_input = """                  <input 
                    type="text" 
                    value={conf.model} 
                    onChange={e => handleUpdate(agent.id, 'model', e.target.value)}
                    placeholder={agent.defaultModel}
                    className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] font-mono"
                  />"""

new_input = """                  <select 
                    value={conf.model || agent.defaultModel} 
                    onChange={e => handleUpdate(agent.id, 'model', e.target.value)}
                    className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] custom-scrollbar"
                  >
                    {(providerModels[conf.provider] || []).map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
                    ))}
                    {/* Allow the hardcoded defaultModel to be selected if it's missing from the list */}
                    {!(providerModels[conf.provider] || []).find(m => m.id === (conf.model || agent.defaultModel)) && (
                       <option value={conf.model || agent.defaultModel}>{conf.model || agent.defaultModel}</option>
                    )}
                  </select>"""

content = content.replace(old_input, new_input)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
