import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

settings_view_code = """
  const SettingsView = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [statusMsg, setStatusMsg] = useState('');

    const handleSave = async () => {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setStatusMsg('Please fill out all fields.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setStatusMsg('New passwords do not match.');
        return;
      }

      try {
        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentPassword, newPassword })
        });
        const data = await res.json();
        
        if (data.success) {
          setStatusMsg('Password updated successfully!');
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        } else {
          setStatusMsg(data.error || 'Failed to update password.');
        }
      } catch (err) {
        setStatusMsg('Network error.');
      }
    };

    return (
      <div className="w-full max-w-3xl mx-auto py-8 px-6 text-[#e0d8c4] animate-fade-in-up font-sans">
        <h1 className="text-[#ff5f56] text-3xl font-bold mb-2 tracking-tight">Security Settings</h1>
        <p className="text-[#8a7c60] text-sm mb-12">Manage your master password and system security preferences.</p>

        <div className="space-y-8">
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

          <div className="flex items-center justify-between pt-4">
            <p className={`text-sm ${statusMsg.includes('success') ? 'text-green-500' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
            <button 
              onClick={handleSave}
              className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer border border-[#3d3730]"
            >
              Update Password
            </button>
          </div>
        </div>
      </div>
    );
  };

  const MissionControl: NextPage = () => {
"""

content = content.replace("  const MissionControl: NextPage = () => {", settings_view_code)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
