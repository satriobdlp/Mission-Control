with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# The first modal is inside CRMView. We just need to find it and remove it.
# Let's find the position of CRMView
crm_idx = content.find('function CRMView()')
memory_idx = content.find('function MemoryView()')

# The modal in CRMView is between crm_idx and memory_idx
crm_content = content[crm_idx:memory_idx]

import re
# Remove the document modal from CRM view
crm_content_clean = re.sub(r'\{/\* Document Modal \*/\}.*?\}\)\}', '', crm_content, flags=re.DOTALL)

content = content[:crm_idx] + crm_content_clean + content[memory_idx:]

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
