import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

find_str = "            {currentView === 'tasks' ? ("
replace_str = """            {currentView === 'settings' ? (
              <SettingsView />
            ) : currentView === 'tasks' ? ("""

content = content.replace(find_str, replace_str)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
