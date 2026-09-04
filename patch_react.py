with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

content = content.replace("import { useState, useEffect, useRef } from 'react';", "import React, { useState, useEffect, useRef } from 'react';")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
