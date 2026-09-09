import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Update Sidebar Props
old_sidebar_props = """const Sidebar = ({ isOpen, setOpen, currentView, setCurrentView }: {
  isOpen: boolean;
  setOpen: (b: boolean) => void;
  currentView: 'tasks' | 'office' | 'team' | 'extensions';
  setCurrentView: (v: 'tasks' | 'office' | 'team' | 'extensions') => void;
}) => {"""

new_sidebar_props = """const Sidebar = ({ isOpen, setOpen, currentView, setCurrentView, onSettingsClick }: {
  isOpen: boolean;
  setOpen: (b: boolean) => void;
  currentView: 'tasks' | 'office' | 'team' | 'extensions';
  setCurrentView: (v: 'tasks' | 'office' | 'team' | 'extensions') => void;
  onSettingsClick: () => void;
}) => {"""

content = content.replace(old_sidebar_props, new_sidebar_props)

# Update Button onClick
old_button = "onClick={() => setSettingsOpen(true)}"
new_button = "onClick={onSettingsClick}"
content = content.replace(old_button, new_button)

# Update MissionControl Sidebar Usage
old_sidebar_usage = """<Sidebar 
          isOpen={isSidebarOpen} 
          setOpen={setSidebarOpen} 
          currentView={currentView}
          setCurrentView={setCurrentView}
        />"""

new_sidebar_usage = """<Sidebar 
          isOpen={isSidebarOpen} 
          setOpen={setSidebarOpen} 
          currentView={currentView}
          setCurrentView={setCurrentView}
          onSettingsClick={() => setSettingsOpen(true)}
        />"""

content = content.replace(old_sidebar_usage, new_sidebar_usage)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
