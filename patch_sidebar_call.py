import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_call = """      <Sidebar 
          isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} 
          currentView={currentView} setCurrentView={setCurrentView} 
          notifications={notifications} setNotifications={setNotifications}
          showNotifPanel={showNotifPanel} setShowNotifPanel={setShowNotifPanel}
        />"""

new_call = """      <Sidebar 
          isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} 
          currentView={currentView} setCurrentView={setCurrentView} 
          notifications={notifications} setNotifications={setNotifications}
          showNotifPanel={showNotifPanel} setShowNotifPanel={setShowNotifPanel}
          onSettingsClick={() => setSettingsOpen(true)}
        />"""

content = content.replace(old_call, new_call)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
