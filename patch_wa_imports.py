with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

imports = "import type { NextApiRequest, NextApiResponse } from 'next';\nimport fs from 'fs';\nimport path from 'path';\n"
content = content.replace("import type { NextApiRequest, NextApiResponse } from 'next';", imports)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
