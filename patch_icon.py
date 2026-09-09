import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_button = '<button className="hover:text-[#e0d8c4]" title="Settings">'
new_button = '<button onClick={() => setActiveModal(\'settings\')} className="hover:text-[#e0d8c4] cursor-pointer" title="Settings">'

content = content.replace(old_button, new_button)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
