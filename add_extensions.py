import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add Extensions to menuItems
menu_orig = "{ name: 'System', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },"
menu_new = menu_orig + "\n    { name: 'Extensions', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },"
content = content.replace(menu_orig, menu_new)

# 2. Add ExtensionsView condition
view_orig = """          ) : currentView === 'team' ? (
            <TeamView 
              profiles={agentProfiles} 
              onEditRoleCard={(id) => { setSelectedAgentId(id); setIsTeamModalOpen(true); }} 
            />
          ) : ("""

view_new = """          ) : currentView === 'team' ? (
            <TeamView 
              profiles={agentProfiles} 
              onEditRoleCard={(id) => { setSelectedAgentId(id); setIsTeamModalOpen(true); }} 
            />
          ) : currentView === 'extensions' ? (
            <ExtensionsView />
          ) : ("""
content = content.replace(view_orig, view_new)

# 3. Allow view switching
switch_orig = "if (viewName === 'tasks' || viewName === 'office' || viewName === 'team') {"
switch_new = "if (viewName === 'tasks' || viewName === 'office' || viewName === 'team' || viewName === 'extensions') {"
content = content.replace(switch_orig, switch_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
