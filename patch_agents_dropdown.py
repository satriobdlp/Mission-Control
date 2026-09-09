import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_agents_state = """  const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
  const [statusMsg, setStatusMsg] = useState('');"""

new_agents_state = """  const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
  const [availableProviders, setAvailableProviders] = useState<{id: string, name: string}[]>([]);
  const [statusMsg, setStatusMsg] = useState('');"""

content = content.replace(old_agents_state, new_agents_state)

old_effect = """  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(data => {
      if (data.agentsConfig) setAgentsConfig(data.agentsConfig);
    });
  }, []);"""

new_effect = """  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(data => {
      if (data.agentsConfig) setAgentsConfig(data.agentsConfig);
      
      const providers = new Set<string>();
      if (data.apiKeys) {
         data.apiKeys.forEach((k:any) => providers.add(k.provider || 'gemini'));
      }
      
      const pList = [{ id: 'gemini', name: 'Antigravity OAuth (Gemini)' }];
      if (providers.has('gemini')) pList.push({ id: 'gemini_studio', name: 'Google AI Studio (Gemini)' });
      if (providers.has('anthropic')) pList.push({ id: 'anthropic', name: 'Anthropic Claude' });
      if (providers.has('openai')) pList.push({ id: 'openai', name: 'OpenAI' });
      
      setAvailableProviders(pList);
    });
  }, []);"""

content = content.replace(old_effect, new_effect)


old_select = """                  <select 
                    value={conf.provider} 
                    onChange={e => handleUpdate(agent.id, 'provider', e.target.value)}
                    className="w-32 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040]"
                  >
                    <option value="gemini">Gemini</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="openai">OpenAI</option>
                  </select>"""

new_select = """                  <select 
                    value={conf.provider} 
                    onChange={e => handleUpdate(agent.id, 'provider', e.target.value)}
                    className="w-48 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] custom-scrollbar"
                  >
                    {availableProviders.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>"""

content = content.replace(old_select, new_select)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
