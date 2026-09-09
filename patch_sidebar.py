import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_click = """                onClick={() => {
                  if (viewName === 'tasks' || viewName === 'office' || viewName === 'team' || viewName === 'extensions' || viewName === 'crm' || viewName === 'memory') {
                    setCurrentView(viewName as any);
                  } else {
                    setCurrentView('tasks');
                  }
                }}"""

new_click = """                onClick={() => {
                  if (['tasks', 'office', 'team', 'extensions', 'crm', 'memory', 'agents', 'settings'].includes(viewName)) {
                    setCurrentView(viewName as any);
                  } else {
                    setCurrentView('tasks');
                  }
                }}"""

content = content.replace(old_click, new_click)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
