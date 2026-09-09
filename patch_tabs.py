import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add state to MissionControl
old_state = "  const [isSettingsOpen, setSettingsOpen] = useState(false);\n  const [newPassword, setNewPassword] = useState('');"
new_state = "  const [settingsTab, setSettingsTab] = useState<'password' | 'apikeys'>('password');"
content = content.replace(old_state, new_state)

# 2. Update Sidebar definition and return for 'settings'
old_sidebar_settings = """const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel, onSettingsClick }: any) => {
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
    }"""

new_sidebar_settings = """const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel, onSettingsClick, settingsTab, setSettingsTab }: any) => {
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
          
          <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar px-2">
            <div>
              <div className="text-[10px] text-[#6a5c40] font-bold px-2 py-1 uppercase tracking-wider mb-1">Security</div>
              <div onClick={() => setSettingsTab('password')} className={`flex items-center space-x-3 px-2 py-2 rounded-md cursor-pointer text-sm font-medium border ${settingsTab === 'password' ? 'bg-[#1c1815] text-[#e0d8c4] border-[#2a2620]' : 'border-transparent text-[#8a7c60] hover:text-[#e0d8c4] hover:bg-[#181410]'}`}>
                <svg className={`w-4 h-4 ${settingsTab === 'password' ? 'text-[#e8b040]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                {isOpen && <span>Password</span>}
              </div>
            </div>
            
            <div>
              <div className="text-[10px] text-[#6a5c40] font-bold px-2 py-1 uppercase tracking-wider mb-1">Credentials</div>
              <div onClick={() => setSettingsTab('apikeys')} className={`flex items-center space-x-3 px-2 py-2 rounded-md cursor-pointer text-sm font-medium border ${settingsTab === 'apikeys' ? 'bg-[#1c1815] text-[#e0d8c4] border-[#2a2620]' : 'border-transparent text-[#8a7c60] hover:text-[#e0d8c4] hover:bg-[#181410]'}`}>
                <svg className={`w-4 h-4 ${settingsTab === 'apikeys' ? 'text-[#8aac5a]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                {isOpen && <span>API Keys</span>}
              </div>
            </div>
          </div>
        </nav>
      );
    }"""
content = content.replace(old_sidebar_settings, new_sidebar_settings)

# 3. Update Sidebar call in MissionControl
old_sidebar_call = """<Sidebar 
          isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} 
          currentView={currentView} setCurrentView={setCurrentView} 
          notifications={notifications} setNotifications={setNotifications}
          showNotifPanel={showNotifPanel} setShowNotifPanel={setShowNotifPanel}
          onSettingsClick={() => setCurrentView('settings')}
        />"""

new_sidebar_call = """<Sidebar 
          isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} 
          currentView={currentView} setCurrentView={setCurrentView} 
          notifications={notifications} setNotifications={setNotifications}
          showNotifPanel={showNotifPanel} setShowNotifPanel={setShowNotifPanel}
          onSettingsClick={() => setCurrentView('settings')}
          settingsTab={settingsTab} setSettingsTab={setSettingsTab}
        />"""
content = content.replace(old_sidebar_call, new_sidebar_call)

# 4. Update SettingsView definition
old_settings_view = "const SettingsView = () => {"
new_settings_view = "const SettingsView = ({ activeTab }: { activeTab: 'password' | 'apikeys' }) => {"
content = content.replace(old_settings_view, new_settings_view)

# 5. Update SettingsView conditionally render UI parts
# In SettingsView return block:
# We will wrap the password block and apikey block in checks.
# Wait, I can just find the headers and wrap them.
# The structure is: 
# <div className="space-y-8">
#   <div> <h3 Password> ... </div>
#   <div class=flex items-center justify-between pt-4> <p> <button>Save Changes
#   <div> <h3 API Keys> ... </div>
#   <div class=flex ... pt-4> <p> <button>Save Changes

find_password_block = """          <div>
            <h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Password</h3>"""
replace_password_block = """          {activeTab === 'password' && (
            <div>
              <h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Password</h3>"""
content = content.replace(find_password_block, replace_password_block)

find_password_end = """          <div className="flex items-center justify-between pt-4">
            <p className={`text-sm ${statusMsg.includes("success") ? "text-green-500" : "text-[#ff5f56]"}`}>{statusMsg}</p>
            <button 
              onClick={handleSave}
              className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer border border-[#3d3730]"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );"""
# Wait, the string replace might be tricky with the exact spacing. I will use regex to wrap them.

content = re.sub(
    r'(<div>\s*<h3 className="text-\[11px\] font-bold text-\[\#6a5c40\] tracking-widest uppercase mb-4">Password</h3>.*?)(\s*<div className="flex items-center justify-between pt-4">)',
    r'{activeTab === "password" && (\1)} \2',
    content, flags=re.DOTALL
)

content = re.sub(
    r'(<div>\s*<h3 className="text-\[11px\] font-bold text-\[\#6a5c40\] tracking-widest uppercase mb-4 mt-8">API Keys \(Gemini\)</h3>.*?)(\s*<div className="flex items-center justify-between pt-4">)',
    r'{activeTab === "apikeys" && (\1)} \2',
    content, flags=re.DOTALL
)

# And change the H1 title based on activeTab
content = content.replace(
    '<h1 className="text-[#ff5f56] text-3xl font-bold mb-2 tracking-tight">Security Settings</h1>',
    '<h1 className="text-[#ff5f56] text-3xl font-bold mb-2 tracking-tight">{activeTab === "password" ? "Security Settings" : "Credentials"}</h1>'
)

# 6. Update SettingsView call in main
content = content.replace("<SettingsView />", "<SettingsView activeTab={settingsTab} />")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
