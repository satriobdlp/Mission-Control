import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add states
old_states = "const [keyStatus, setKeyStatus] = useState<Record<string, 'valid' | 'invalid'>>({});"
new_states = "const [keyStatus, setKeyStatus] = useState<Record<string, 'valid' | 'invalid'>>({});\n    const [editingId, setEditingId] = useState<string | null>(null);\n    const [editLabel, setEditLabel] = useState('');\n    const [editKey, setEditKey] = useState('');"
content = content.replace(old_states, new_states)

# 2. Add edit functions
old_funcs = "const removeApiKey = (id: string) => {"
new_funcs = """    const startEditing = (k: any) => {
      setEditingId(k.id);
      setEditLabel(k.label);
      setEditKey('');
    };

    const saveEdit = () => {
      setApiKeys(apiKeys.map(k => {
        if (k.id === editingId) {
          return { ...k, label: editLabel, key: editKey || k.key, isMasked: editKey ? false : k.isMasked };
        }
        return k;
      }));
      setEditingId(null);
    };

    const removeApiKey = (id: string) => {"""
content = content.replace(old_funcs, new_funcs)

# 3. Modify mapping to remove radio button and add Edit view
old_map = """                    <div key={k.id} className={`flex items-center justify-between p-3 rounded-md border ${k.isActive ? 'border-[#8aac5a] bg-[#1a2e1a]/20' : 'border-[#2a2620] bg-[#1c1815]'}`}>
                      <div className="flex items-center space-x-4">
                        <input 
                          type="radio" 
                          checked={k.isActive} 
                          onChange={() => setActiveApiKey(k.id, p)}
                          className="w-4 h-4 text-[#8aac5a] bg-black border-[#2a2620] focus:ring-[#8aac5a] focus:ring-2 cursor-pointer"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-bold text-[#e0d8c4]">{k.label}</p>
                            <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded ${badgeColor}`}>{p}</span>
                          </div>
                          <p className="text-xs text-[#8a7c60] font-mono">{k.key}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {keyStatus[k.id] === 'valid' && <span className="text-xs font-bold text-[#8aac5a] bg-[#1a2e1a]/50 px-2 py-1 rounded">VALID</span>}
                        {keyStatus[k.id] === 'invalid' && <span className="text-xs font-bold text-[#ff5f56] bg-[#3a1a1a]/50 px-2 py-1 rounded">INVALID</span>}
                        <button onClick={() => testKey(k.id)} disabled={testingId === k.id} className="text-[#c4b894] hover:text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50 transition-colors">{testingId === k.id ? 'Testing...' : 'Test'}</button>
                        <button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider transition-colors">Remove</button>
                      </div>
                    </div>"""

new_map = """                    <div key={k.id} className={`flex items-center justify-between p-3 rounded-md border border-[#2a2620] bg-[#1c1815]`}>
                      {editingId === k.id ? (
                        <div className="flex-1 flex items-center space-x-3 mr-4">
                          <input type="text" value={editLabel} onChange={e => setEditLabel(e.target.value)} className="w-1/3 bg-[#0a0908] border border-[#e8b040] rounded p-1 text-sm text-white focus:outline-none" />
                          <input type="text" placeholder="Paste new key or leave blank to keep..." value={editKey} onChange={e => setEditKey(e.target.value)} className="flex-1 bg-[#0a0908] border border-[#e8b040] rounded p-1 text-sm text-white focus:outline-none font-mono" />
                        </div>
                      ) : (
                        <div className="flex items-center space-x-4">
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="text-sm font-bold text-[#e0d8c4]">{k.label}</p>
                              <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded ${badgeColor}`}>{p}</span>
                            </div>
                            <p className="text-xs text-[#8a7c60] font-mono">{k.key}</p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center space-x-3">
                        {editingId === k.id ? (
                          <button onClick={saveEdit} className="text-[#8aac5a] hover:text-green-400 text-xs font-bold uppercase tracking-wider transition-colors">Done</button>
                        ) : (
                          <>
                            {keyStatus[k.id] === 'valid' && <span className="text-xs font-bold text-[#8aac5a] bg-[#1a2e1a]/50 px-2 py-1 rounded">VALID</span>}
                            {keyStatus[k.id] === 'invalid' && <span className="text-xs font-bold text-[#ff5f56] bg-[#3a1a1a]/50 px-2 py-1 rounded">INVALID</span>}
                            <button onClick={() => testKey(k.id)} disabled={testingId === k.id} className="text-[#c4b894] hover:text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50 transition-colors">{testingId === k.id ? 'Testing...' : 'Test'}</button>
                            <button onClick={() => startEditing(k)} className="text-[#6498b8] hover:text-blue-400 text-xs font-bold uppercase tracking-wider transition-colors">Edit</button>
                            <button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider transition-colors">Remove</button>
                          </>
                        )}
                      </div>
                    </div>"""
content = content.replace(old_map, new_map)

# 4. Remove active logic from execute.ts and triage.ts
# I'll just change the python script to run a separate command for execute.ts and triage.ts

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
