import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add newApiProvider state
old_state = "const [newApiLabel, setNewApiLabel] = useState('');"
new_state = "const [newApiLabel, setNewApiLabel] = useState('');\n    const [newApiProvider, setNewApiProvider] = useState('anthropic');"
content = content.replace(old_state, new_state)

# 2. Update addApiKey function to include provider, and check active per-provider
old_add = """    const addApiKey = () => {
      if (!newApiKey) return;
      const keyObj = {
        id: Date.now().toString(),
        label: newApiLabel || `Key ${apiKeys.length + 1}`,
        key: newApiKey,
        isActive: apiKeys.length === 0
      };
      setApiKeys([...apiKeys, keyObj]);
      setNewApiKey('');
      setNewApiLabel('');
    };"""

new_add = """    const addApiKey = () => {
      if (!newApiKey) return;
      const providerKeys = apiKeys.filter(k => (k.provider || 'gemini') === newApiProvider);
      const keyObj = {
        id: Date.now().toString(),
        label: newApiLabel || `${newApiProvider} Key ${providerKeys.length + 1}`,
        key: newApiKey,
        provider: newApiProvider,
        isActive: providerKeys.length === 0
      };
      setApiKeys([...apiKeys, keyObj]);
      setNewApiKey('');
      setNewApiLabel('');
    };"""
content = content.replace(old_add, new_add)

# 3. Update setActiveApiKey to group by provider
old_set_active = """    const setActiveApiKey = (id: string) => {
      setApiKeys(apiKeys.map(k => ({ ...k, isActive: k.id === id })));
    };"""

new_set_active = """    const setActiveApiKey = (id: string, provider: string) => {
      setApiKeys(apiKeys.map(k => {
        if ((k.provider || 'gemini') === provider) {
          return { ...k, isActive: k.id === id };
        }
        return k;
      }));
    };"""
content = content.replace(old_set_active, new_set_active)

# 4. Update Header and UI
content = content.replace('<h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4 mt-8">API Keys (Gemini)</h3>', '<h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4 mt-8">Provider API Keys</h3>')

old_map = """                  {apiKeys.map((k) => (
                    <div key={k.id} className={`flex items-center justify-between p-3 rounded-md border ${k.isActive ? 'border-[#8aac5a] bg-[#1a2e1a]/20' : 'border-[#2a2620] bg-[#1c1815]'}`}>
                      <div className="flex items-center space-x-4">
                        <input 
                          type="radio" 
                          checked={k.isActive} 
                          onChange={() => setActiveApiKey(k.id)}"""

new_map = """                  {apiKeys.map((k) => {
                    const p = k.provider || 'gemini';
                    const badgeColor = p === 'anthropic' ? 'bg-[#c9a77b]/20 text-[#c9a77b]' : p === 'openai' ? 'bg-[#10a37f]/20 text-[#10a37f]' : 'bg-[#4b9cd3]/20 text-[#4b9cd3]';
                    return (
                    <div key={k.id} className={`flex items-center justify-between p-3 rounded-md border ${k.isActive ? 'border-[#8aac5a] bg-[#1a2e1a]/20' : 'border-[#2a2620] bg-[#1c1815]'}`}>
                      <div className="flex items-center space-x-4">
                        <input 
                          type="radio" 
                          checked={k.isActive} 
                          onChange={() => setActiveApiKey(k.id, p)}"""
content = content.replace(old_map, new_map)

# Add badge inside the map
old_label = """                          <p className="text-sm font-bold text-[#e0d8c4]">{k.label}</p>"""
new_label = """                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-bold text-[#e0d8c4]">{k.label}</p>
                            <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded ${badgeColor}`}>{p}</span>
                          </div>"""
content = content.replace(old_label, new_label)

# Close the map block correctly since I added { return ( ... )}
old_map_close = """                      <button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider">Remove</button>
                    </div>
                  ))}"""
new_map_close = """                      <button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider">Remove</button>
                    </div>
                  );})}"""
content = content.replace(old_map_close, new_map_close)


# Update Add UI
old_add_ui = """                  <div className="flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-3 pt-4 border-t border-[#2a2620]">
                    <input 
                      type="text" 
                      placeholder="Account Name (e.g. Personal)" 
                      value={newApiLabel}
                      onChange={e => setNewApiLabel(e.target.value)}
                      className="w-full md:w-1/3 bg-[#0a0908] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#e8b040]"
                    />
                    <input 
                      type="text" 
                      placeholder="Paste Gemini API Key..." 
                      value={newApiKey}
                      onChange={e => setNewApiKey(e.target.value)}
                      className="w-full bg-[#0a0908] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#e8b040] font-mono"
                    />
                    <button onClick={addApiKey} className="w-full md:w-auto bg-[#2a2620] hover:bg-[#3d3730] text-white px-4 py-2 rounded-md text-sm font-semibold whitespace-nowrap">Add Key</button>
                  </div>"""

new_add_ui = """                  <div className="flex flex-col space-y-3 pt-4 border-t border-[#2a2620]">
                    <div className="flex space-x-3">
                      <select 
                        value={newApiProvider} 
                        onChange={e => setNewApiProvider(e.target.value)}
                        className="w-1/3 bg-[#0a0908] border border-[#2a2620] rounded-md p-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-[#e8b040] custom-scrollbar"
                      >
                        <option value="anthropic">Anthropic</option>
                        <option value="openai">OpenAI</option>
                        <option value="gemini">Gemini</option>
                      </select>
                      <input 
                        type="text" 
                        placeholder="Account Name (e.g. Personal)" 
                        value={newApiLabel}
                        onChange={e => setNewApiLabel(e.target.value)}
                        className="w-2/3 bg-[#0a0908] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#e8b040]"
                      />
                    </div>
                    <div className="flex space-x-3">
                      <input 
                        type="text" 
                        placeholder="Paste API Key here..." 
                        value={newApiKey}
                        onChange={e => setNewApiKey(e.target.value)}
                        className="w-full bg-[#0a0908] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#e8b040] font-mono"
                      />
                      <button onClick={addApiKey} className="w-auto bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold whitespace-nowrap transition-colors">Add</button>
                    </div>
                  </div>"""
content = content.replace(old_add_ui, new_add_ui)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
