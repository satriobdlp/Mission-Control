const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const importStr = "import { getInitialAgents } from '../config/teamConfig';\n";
if (!content.includes('teamConfig')) {
    content = content.replace("import { Terminal, Plus, Search, Calendar, Folder, User, Settings, ArrowUpRight, X } from 'lucide-react';", importStr + "import { Terminal, Plus, Search, Calendar, Folder, User, Settings, ArrowUpRight, X } from 'lucide-react';");
}

const oldState = `  const [officeAgents, setOfficeAgents] = useState<Agent[]>([
    { id: 'leo', name: 'Leo', avatar: <AgentAvatar type="alex" />, desk: { col: 2, row: 1 }, status: 'idle', skin: '#e8b98a', hair: '#3a2a20', shirt: '#e0674b', seed: 0.0 },
  ]);`;
const newState = `  const [officeAgents, setOfficeAgents] = useState<Agent[]>(getInitialAgents().map(a => ({ ...a, avatar: <AgentAvatar type="alex" /> })));`;

content = content.replace(oldState, newState);
fs.writeFileSync('src/pages/index.tsx', content);
console.log('Updated initial agents');
