with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

content = content.replace("useState<'tasks' | 'office' | 'team'>", "useState<'tasks' | 'office' | 'team' | 'extensions'>")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
