import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_def = "const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel }: any) => {"
new_def = "const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel, onSettingsClick }: any) => {"

content = content.replace(old_def, new_def)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
