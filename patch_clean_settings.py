import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Find the start and end of SettingsView
start_idx = content.find("const SettingsView = ({ activeTab }: { activeTab: 'password' | 'apikeys' }) => {")
end_idx = content.find("const MissionControl: NextPage = () => {")

clean_settings_view = """const SettingsView = ({ activeTab }: { activeTab: 'password' | 'apikeys' }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [statusMsg, setStatusMsg] = useState('');
    const [apiKeys, setApiKeys] = useState<any[]>([]);
    const [newApiKey, setNewApiKey] = useState('');
    const [newApiLabel, setNewApiLabel] = useState('');

    useEffect(() => {
      fetch('/api/settings').then(res => res.json()).then(data => {
        if (data.apiKeys) setApiKeys(data.apiKeys);
      });
    }, []);

    const addApiKey = () => {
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
    };

    const removeApiKey = (id: string) => {
      setApiKeys(apiKeys.filter(k => k.id !== id));
    };

    const setActiveApiKey = (id: string) => {
      setApiKeys(apiKeys.map(k => ({ ...k, isActive: k.id === id })));
    };

    const handleSave = async () => {
      if (newPassword && newPassword !== confirmPassword) {
        setStatusMsg('New passwords do not match.');
        return;
      }

      try {
        const payload: any = { apiKeys };
        if (newPassword) {
          if (!currentPassword) {
            setStatusMsg('Current password is required to change password.');
            return;
          }
          payload.currentPassword = currentPassword;
          payload.newPassword = newPassword;
        }

        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        
        if (data.success) {
          setStatusMsg('Settings updated successfully!');
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        } else {
          setStatusMsg(data.error || 'Failed to save changes.');
        }
      } catch (err) {
        setStatusMsg('Network error.');
      }
    };

    return (
      <div className="w-full max-w-3xl mx-auto py-8 px-6 text-[#e0d8c4] animate-fade-in-up font-sans">
        <h1 className="text-[#ff5f56] text-3xl font-bold mb-2 tracking-tight">{activeTab === 'password' ? 'Security Settings' : 'Credentials'}</h1>
        <p className="text-[#8a7c60] text-sm mb-12">Manage your master password and system security preferences.</p>

        <div className="space-y-8">
          
          {activeTab === 'password' && (
            <div>
              <h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Password</h3>
              
              <div className="bg-[#121110] border border-[#2a2620] rounded-xl p-6">
                <div className="space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#2a2620] pb-5">
                    <div className="mb-3 md:mb-0">
                      <label className="block text-sm font-semibold text-[#e0d8c4] mb-1">Current Password</label>
                      <p className="text-xs text-[#8a7c60]">Required to authorize changes to your security settings.</p>
                    </div>
                    <input 
                      type="password" 
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full md:w-64 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#2a2620] pb-5">
                    <div className="mb-3 md:mb-0">
                      <label className="block text-sm font-semibold text-[#e0d8c4] mb-1">New Password</label>
                      <p className="text-xs text-[#8a7c60]">Choose a strong, unique password.</p>
                    </div>
                    <input 
                      type="password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full md:w-64 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div className="mb-3 md:mb-0">
                      <label className="block text-sm font-semibold text-[#e0d8c4] mb-1">Confirm Password</label>
                      <p className="text-xs text-[#8a7c60]">Verify your new password.</p>
                    </div>
                    <input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full md:w-64 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'apikeys' && (
            <div>
              <h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4 mt-8">API Keys (Gemini)</h3>
              
              <div className="bg-[#121110] border border-[#2a2620] rounded-xl p-6">
                <div className="space-y-4">
                  {apiKeys.map((k) => (
                    <div key={k.id} className={`flex items-center justify-between p-3 rounded-md border ${k.isActive ? 'border-[#8aac5a] bg-[#1a2e1a]/20' : 'border-[#2a2620] bg-[#1c1815]'}`}>
                      <div className="flex items-center space-x-4">
                        <input 
                          type="radio" 
                          checked={k.isActive} 
                          onChange={() => setActiveApiKey(k.id)}
                          className="w-4 h-4 text-[#8aac5a] bg-black border-[#2a2620] focus:ring-[#8aac5a] focus:ring-2 cursor-pointer"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#e0d8c4]">{k.label}</p>
                          <p className="text-xs text-[#8a7c60] font-mono">{k.key}</p>
                        </div>
                      </div>
                      <button onClick={() => removeApiKey(k.id)} className="text-[#ff5f56] hover:text-red-400 text-xs font-bold uppercase tracking-wider">Remove</button>
                    </div>
                  ))}

                  <div className="flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-3 pt-4 border-t border-[#2a2620]">
                    <input 
                      type="text" 
                      placeholder="Label (e.g. Workspace Key)" 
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
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4">
            <p className={`text-sm ${statusMsg.includes('success') ? 'text-green-500' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
            <button 
              onClick={handleSave}
              className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer border border-[#3d3730]"
            >
              Save Changes
            </button>
          </div>

        </div>
      </div>
    );
  };
"""

content = content[:start_idx] + clean_settings_view + "\n  " + content[end_idx:]

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
