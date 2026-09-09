import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Create the ConnectionsManager component code
connections_manager_code = """
const ConnectionsManager = ({ apiKeys, setApiKeys, saveToBackend }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<any>(null);
  
  const [editLabel, setEditLabel] = useState('');
  const [editKeyStr, setEditKeyStr] = useState('');
  const [editProvider, setEditProvider] = useState('gemini');
  const [testingStatus, setTestingStatus] = useState<'idle'|'testing'|'valid'|'invalid'>('idle');

  const openAddModal = () => {
    setEditingKey(null);
    setEditLabel('');
    setEditKeyStr('');
    setEditProvider('gemini');
    setTestingStatus('idle');
    setIsModalOpen(true);
  };

  const openEditModal = (k: any) => {
    setEditingKey(k);
    setEditLabel(k.label);
    setEditKeyStr(''); // Blank because it's masked
    setEditProvider(k.provider || 'gemini');
    setTestingStatus('idle');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveConnection = async () => {
    let updatedKeys = [...apiKeys];
    if (editingKey) {
      updatedKeys = updatedKeys.map(k => {
        if (k.id === editingKey.id) {
          return { 
            ...k, 
            label: editLabel, 
            provider: editProvider,
            key: editKeyStr ? editKeyStr : k.key,
            isMasked: editKeyStr ? false : k.isMasked
          };
        }
        return k;
      });
    } else {
      if (!editKeyStr) return; // Need a key for new connections
      updatedKeys.push({
        id: Date.now().toString(),
        label: editLabel || 'New Connection',
        provider: editProvider,
        key: editKeyStr,
        isActive: true,
        isMasked: false
      });
    }
    setApiKeys(updatedKeys);
    closeModal();
    // Trigger backend save
    saveToBackend(updatedKeys);
  };

  const handleDelete = (id: string) => {
    const updated = apiKeys.filter((k:any) => k.id !== id);
    setApiKeys(updated);
    saveToBackend(updated);
  };

  const toggleActive = (id: string) => {
    const updated = apiKeys.map((k:any) => k.id === id ? { ...k, isActive: !k.isActive } : k);
    setApiKeys(updated);
    saveToBackend(updated);
  };

  const testCurrentForm = async () => {
    setTestingStatus('testing');
    try {
      const payload: any = { provider: editProvider };
      if (editKeyStr) {
        payload.key = editKeyStr;
      } else if (editingKey && editingKey.id) {
        payload.id = editingKey.id;
      } else {
        setTestingStatus('invalid');
        return;
      }

      const res = await fetch('/api/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setTestingStatus(data.valid ? 'valid' : 'invalid');
    } catch {
      setTestingStatus('invalid');
    }
  };

  return (
    <div className="bg-[#1c1815] border border-[#2a2620] rounded-xl p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-[#e0d8c4]">Connections</h2>
      </div>

      <div className="space-y-4 mb-6">
        {apiKeys.length === 0 && <p className="text-[#8a7c60] text-sm italic">No API connections added yet.</p>}
        {apiKeys.map((k: any, index: number) => (
          <div key={k.id} className="flex items-center justify-between p-4 bg-[#121110] border border-[#2a2620] rounded-lg">
            <div className="flex items-center space-x-4">
              <svg className="w-5 h-5 text-[#8a7c60]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <div>
                <p className="text-[#e0d8c4] font-medium text-sm">{k.label}</p>
                <div className="flex items-center space-x-3 mt-1">
                  <div className="flex items-center space-x-1">
                    <div className={`w-2 h-2 rounded-full ${k.isActive ? 'bg-[#8aac5a]' : 'bg-[#6a5c40]'}`}></div>
                    <span className={`text-xs ${k.isActive ? 'text-[#8aac5a]' : 'text-[#6a5c40]'}`}>{k.isActive ? 'active' : 'inactive'}</span>
                  </div>
                  <span className="text-xs bg-[#2a2620] text-[#c4b894] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">{k.provider || 'Gemini'}</span>
                  <span className="text-xs text-[#8a7c60]">#{index + 1}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <button onClick={() => openEditModal(k)} className="flex flex-col items-center text-[#8a7c60] hover:text-[#e0d8c4] transition-colors">
                <svg className="w-4 h-4 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                <span className="text-[10px]">Edit</span>
              </button>
              <button onClick={() => handleDelete(k.id)} className="flex flex-col items-center text-[#ff5f56] hover:text-red-400 transition-colors">
                <svg className="w-4 h-4 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                <span className="text-[10px]">Delete</span>
              </button>
              
              <button onClick={() => toggleActive(k.id)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${k.isActive ? 'bg-[#ff5f56]' : 'bg-[#2a2620]'}`}>
                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${k.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={openAddModal} className="bg-[#ff5f56] hover:bg-red-500 text-white px-5 py-2 rounded-md text-sm font-bold flex items-center shadow-lg transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
        Add
      </button>

      {/* Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#1c1815] border border-[#2a2620] rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-[#e0d8c4] mb-6">{editingKey ? 'Edit Connection' : 'Add Connection'}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#e0d8c4] mb-2">Name</label>
                <input 
                  type="text" 
                  value={editLabel} 
                  onChange={e => setEditLabel(e.target.value)} 
                  placeholder="e.g. Workspace Gemini Key"
                  className="w-full bg-[#121110] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#e0d8c4] mb-2">Provider</label>
                <select 
                  value={editProvider} 
                  onChange={e => setEditProvider(e.target.value)} 
                  className="w-full bg-[#121110] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56]"
                >
                  <option value="gemini">Gemini</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="openai">OpenAI</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#e0d8c4] mb-2">API Key</label>
                <input 
                  type="text" 
                  value={editKeyStr} 
                  onChange={e => setEditKeyStr(e.target.value)} 
                  placeholder={editingKey && editingKey.isMasked ? "Leave blank to keep existing key..." : "Paste API key here..."}
                  className="w-full bg-[#121110] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] font-mono"
                />
              </div>

              <div className="flex items-center space-x-4 pt-4">
                <button onClick={testCurrentForm} className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors">Test Connection</button>
                {testingStatus === 'testing' && <span className="text-xs font-bold text-[#e8b040]">Testing...</span>}
                {testingStatus === 'valid' && <span className="text-xs font-bold text-[#8aac5a] bg-[#1a2e1a] px-2 py-1 rounded">Valid</span>}
                {testingStatus === 'invalid' && <span className="text-xs font-bold text-[#ff5f56] bg-[#3a1a1a] px-2 py-1 rounded">Invalid</span>}
              </div>

              <div className="flex justify-start space-x-4 pt-6 mt-4 border-t border-[#2a2620]">
                <button onClick={handleSaveConnection} className="bg-[#ff5f56] hover:bg-red-500 text-white px-8 py-2 rounded-md text-sm font-bold shadow-lg transition-colors">Save</button>
                <button onClick={closeModal} className="text-[#8a7c60] hover:text-white px-4 py-2 text-sm font-bold transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
"""

# Insert the new component right before SettingsView
settings_idx = content.find("const SettingsView =")
content = content[:settings_idx] + connections_manager_code + "\n" + content[settings_idx:]


# 2. Modify SettingsView to use it and remove old apiKeys logic
# Replace the entire {activeTab === 'apikeys' && (...)} block with {activeTab === 'apikeys' && <ConnectionsManager ... />}

find_apikeys_start = "{activeTab === 'apikeys' && ("
find_apikeys_end = "          <div className=\"flex items-center justify-between pt-4\">"

start_idx = content.find(find_apikeys_start, settings_idx + len(connections_manager_code))
end_idx = content.find(find_apikeys_end, start_idx)

# We also need a helper in SettingsView to push to backend instantly if we want, or rely on Save Changes.
# 9router auto-saves connections, so let's make it auto-save.
save_to_backend_func = """
    const saveConnectionsToBackend = async (keys: any) => {
      try {
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKeys: keys })
        });
      } catch (err) {
        console.error('Failed to save connections');
      }
    };
"""

# Find where to inject saveConnectionsToBackend
effect_idx = content.find("useEffect(() => {", start_idx - 1500)
content = content[:effect_idx] + save_to_backend_func + "\n    " + content[effect_idx:]

# Now replace the apikeys tab UI
# Because the string might be huge and have nested things, I will carefully slice it out.
new_apikeys_ui = """{activeTab === 'apikeys' && (
            <ConnectionsManager apiKeys={apiKeys} setApiKeys={setApiKeys} saveToBackend={saveConnectionsToBackend} />
          )}

"""
content = content[:start_idx] + new_apikeys_ui + content[end_idx:]


with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
