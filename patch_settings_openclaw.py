import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Add 'settings' to the possible values of currentView in the useState initialization
# Actually, currentView is typed as 'tasks' | 'office' | 'team' | 'extensions' | 'crm' | 'memory' | 'settings'
old_view_state = "const [currentView, setCurrentView] = useState<'tasks' | 'office' | 'team' | 'extensions' | 'crm' | 'memory'>('tasks');"
new_view_state = "const [currentView, setCurrentView] = useState<'tasks' | 'office' | 'team' | 'extensions' | 'crm' | 'memory' | 'settings'>('tasks');"
content = content.replace(old_view_state, new_view_state)

# Wait, the typescript definition in Sidebar props needs 'settings'
old_sidebar_props = """const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel, onSettingsClick }: any) => {"""

new_sidebar_props = """const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel, onSettingsClick }: any) => {
    if (currentView === 'settings') {
      return (
        <nav className={`flex ${isOpen ? 'w-64' : 'w-[72px]'} bg-[#0a0908] text-[#c4b894] py-4 border-r border-[#2c2618] h-screen sticky top-0 flex-col transition-all duration-300 overflow-hidden shrink-0`}>
          <div className="px-4 mb-8">
            <button onClick={() => setCurrentView('tasks')} className="flex items-center text-[#8a7c60] hover:text-[#e0d8c4] text-xs font-mono uppercase tracking-wider">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              {isOpen ? 'Back to app' : 'Back'}
            </button>
          </div>
          {isOpen && <h2 className="px-4 text-white text-xl font-bold mb-6 tracking-wide">Settings</h2>}
          
          <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar px-2">
            <div className="text-[10px] text-[#6a5c40] font-bold px-2 py-1 uppercase tracking-wider mb-1">Security</div>
            <div className="flex items-center space-x-3 px-2 py-2 bg-[#1c1815] text-[#e0d8c4] rounded-md cursor-pointer text-sm font-medium border border-[#2a2620]">
              <svg className="w-4 h-4 text-[#e8b040]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              {isOpen && <span>Password</span>}
            </div>
          </div>
        </nav>
      );
    }
"""
content = content.replace(old_sidebar_props, new_sidebar_props)

# In MissionControl, remove the Settings Modal and replace the <main> block for 'settings' view
# Remove the old Settings Modal first
find_modal = """      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-8 backdrop-blur-sm" style={{zIndex: 9999}}>
          <div className="bg-[#121110] border border-[#2a2620] w-full max-w-md p-6 relative shadow-2xl">
            <button onClick={() => setSettingsOpen(false)} className="absolute top-4 right-4 text-[#8a7c60] hover:text-[#e0d8c4] cursor-pointer">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h2 className="text-[#e8b040] text-xl font-bold mb-6 font-mono tracking-wider">SYSTEM SETTINGS</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[#8a7c60] text-sm font-mono mb-2">Change Master Password</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0a0908] border border-[#2a2620] p-3 text-[#e0d8c4] focus:outline-none focus:border-[#e8b040] font-mono"
                  placeholder="Enter new password..."
                />
              </div>
              <button 
                onClick={async () => {
                  if(!newPassword) return;
                  await fetch('/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ masterPassword: newPassword })
                  });
                  setNewPassword('');
                  alert('Master password updated successfully! Keep it safe.');
                  setSettingsOpen(false);
                }}
                className="w-full bg-[#e8b040] hover:bg-[#ffc857] text-[#0a0908] font-bold py-3 px-4 font-mono transition-colors cursor-pointer"
              >
                SAVE CHANGES
              </button>
            </div>
          </div>
        </div>
      )}"""

content = content.replace(find_modal, "")

# Now inject the SettingsView inside <main>
# We can just put it where currentView is checked.
find_main = """            {currentView === 'tasks' ? ("""
replace_main = """            {currentView === 'settings' ? (
              <SettingsView />
            ) : currentView === 'tasks' ? ("""
content = content.replace(find_main, replace_main)

# And update the gear icon to set currentView instead of isSettingsOpen
find_gear = """onSettingsClick={() => setSettingsOpen(true)}"""
replace_gear = """onSettingsClick={() => setCurrentView('settings')}"""
content = content.replace(find_gear, replace_gear)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
