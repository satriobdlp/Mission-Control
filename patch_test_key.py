import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add states
old_state = "const [newApiProvider, setNewApiProvider] = useState('anthropic');"
new_state = "const [newApiProvider, setNewApiProvider] = useState('anthropic');\n    const [testingId, setTestingId] = useState<string | null>(null);\n    const [keyStatus, setKeyStatus] = useState<Record<string, 'valid' | 'invalid'>>({});"
content = content.replace(old_state, new_state)

# 2. Add testKey function
old_func = "const removeApiKey = (id: string) => {"
new_func = """    const testKey = async (id: string) => {
      setTestingId(id);
      try {
        const res = await fetch('/api/test-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id })
        });
        const data = await res.json();
        setKeyStatus(prev => ({ ...prev, [id]: data.valid ? 'valid' : 'invalid' }));
      } catch {
        setKeyStatus(prev => ({ ...prev, [id]: 'invalid' }));
      }
      setTestingId(null);
    };

    const removeApiKey = (id: string) => {"""
content = content.replace(old_func, new_func)

# 3. Add UI buttons
old_buttons = """<button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider">Remove</button>
                    </div>"""
new_buttons = """<div className="flex items-center space-x-3">
                          {keyStatus[k.id] === 'valid' && <span className="text-xs font-bold text-[#8aac5a] bg-[#1a2e1a]/50 px-2 py-1 rounded">VALID</span>}
                          {keyStatus[k.id] === 'invalid' && <span className="text-xs font-bold text-[#ff5f56] bg-[#3a1a1a]/50 px-2 py-1 rounded">INVALID</span>}
                          <button onClick={() => testKey(k.id)} disabled={testingId === k.id} className="text-[#c4b894] hover:text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50 transition-colors">{testingId === k.id ? 'Testing...' : 'Test'}</button>
                          <button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider transition-colors">Remove</button>
                        </div>
                    </div>"""
content = content.replace(old_buttons, new_buttons)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
