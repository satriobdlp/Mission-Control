import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Replace the specific hardcoded if condition
pattern = r"if \(viewName === 'tasks' \|\| viewName === 'office' \|\| viewName === 'team' \|\| viewName === 'extensions' \|\| viewName === 'crm' \|\| viewName === 'memory'\) \{"
replacement = "if (['tasks', 'office', 'team', 'extensions', 'crm', 'memory', 'agents', 'settings'].includes(viewName)) {"

content, count = re.subn(pattern, replacement, content)
print(f"Replaced {count} instances.")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
