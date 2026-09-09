import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Update the providerModels to only have base models for 'gemini'
old_gemini = """    gemini: [
      { id: 'gemini-3.1-pro-high', name: 'Gemini 3.1 Pro (High)' },
      { id: 'gemini-3.8-flash-high', name: 'Gemini 3.8 Flash' },
      { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6 (Thinking)' },
      { id: 'claude-opus-4-6-thinking', name: 'Claude Opus 4.6 (Thinking)' },
      { id: 'gpt-oss-120b-medium', name: 'GPT-OSS 120B (Medium)' },
      { id: 'gemini-3.1-pro-low', name: 'Gemini 3.1 Pro (Low)' },
    ],"""

new_gemini = """    gemini: [
      { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash' },
      { id: 'gemini-3.7-flash', name: 'Gemini 3.7 Flash' },
      { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash' },
      { id: 'gemini-3.1-pro', name: 'Gemini 3.1 Pro' },
      { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6' },
      { id: 'claude-opus-4-6-thinking', name: 'Claude Opus 4.6' },
      { id: 'gpt-oss-120b-medium', name: 'GPT-OSS 120B' },
    ],"""

content = content.replace(old_gemini, new_gemini)

# 2. Add helper logic inside the map function to extract baseModel and effort
# We replace the map body inside AgentsConfigView
old_map_body = """        {agentsList.map(agent => {
          const conf = agentsConfig[agent.id] || { provider: 'gemini', model: agent.defaultModel };
          return (
            <div key={agent.id} className="bg-[#121110] border border-[#2a2620] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors hover:border-[#3d3730]">"""

new_map_body = """        {agentsList.map(agent => {
          const conf = agentsConfig[agent.id] || { provider: 'gemini', model: agent.defaultModel };
          
          let baseModel = conf.model || agent.defaultModel;
          let effort = '';
          let effortOptions: string[] = [];

          if (conf.provider === 'gemini') {
            if (baseModel.includes('flash')) {
              effortOptions = ['low', 'medium', 'high'];
              if (baseModel.endsWith('-high')) { effort = 'high'; baseModel = baseModel.slice(0, -5); }
              else if (baseModel.endsWith('-medium')) { effort = 'medium'; baseModel = baseModel.slice(0, -7); }
              else if (baseModel.endsWith('-low')) { effort = 'low'; baseModel = baseModel.slice(0, -4); }
              else { effort = 'high'; } // Default fallback
            } else if (baseModel.includes('gemini-3.1-pro')) {
              effortOptions = ['low', 'high'];
              if (baseModel.endsWith('-high')) { effort = 'high'; baseModel = baseModel.slice(0, -5); }
              else if (baseModel.endsWith('-low')) { effort = 'low'; baseModel = baseModel.slice(0, -4); }
              else { effort = 'high'; }
            }
          }

          const handleModelSelect = (newBase: string) => {
             let finalModel = newBase;
             if (conf.provider === 'gemini') {
               if (newBase.includes('flash')) finalModel = newBase + '-high';
               else if (newBase.includes('gemini-3.1-pro')) finalModel = newBase + '-high';
             }
             handleUpdate(agent.id, 'model', finalModel);
          };

          const handleEffortSelect = (newEffort: string) => {
             handleUpdate(agent.id, 'model', baseModel + '-' + newEffort);
          };

          return (
            <div key={agent.id} className="bg-[#121110] border border-[#2a2620] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors hover:border-[#3d3730]">"""

content = content.replace(old_map_body, new_map_body)


# 3. Replace the Model dropdown and add the Effort dropdown
old_dropdowns = """                <div className="flex flex-col space-y-1 flex-1 md:w-48">
                  <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Model ID</label>
                  <select 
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
                  </select>
                </div>"""

new_dropdowns = """                <div className="flex flex-col space-y-1 flex-1 md:w-48">
                  <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Model</label>
                  <select 
                    value={baseModel} 
                    onChange={e => handleModelSelect(e.target.value)}
                    className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] custom-scrollbar"
                  >
                    {(providerModels[conf.provider] || []).map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                    {!(providerModels[conf.provider] || []).find(m => m.id === baseModel) && (
                       <option value={baseModel}>{baseModel}</option>
                    )}
                  </select>
                </div>

                {effortOptions.length > 0 && (
                  <div className="flex flex-col space-y-1 w-24">
                    <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Effort</label>
                    <select 
                      value={effort} 
                      onChange={e => handleEffortSelect(e.target.value)}
                      className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] capitalize"
                    >
                      {effortOptions.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                )}"""

content = content.replace(old_dropdowns, new_dropdowns)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
