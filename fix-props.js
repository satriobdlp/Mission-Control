const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// 1. Update OfficeView declaration props
content = content.replace("sessionId, setSessionId\n}: {", "sessionId, setSessionId, isChatExpanded, setIsChatExpanded\n}: {");
content = content.replace("sessionId: string;\n  setSessionId: React.Dispatch<React.SetStateAction<string>>;\n}) => {", "sessionId: string;\n  setSessionId: React.Dispatch<React.SetStateAction<string>>;\n  isChatExpanded: boolean;\n  setIsChatExpanded: React.Dispatch<React.SetStateAction<boolean>>;\n}) => {");

// 2. Update messages type in OfficeView props
content = content.replace("messages: Array<{ sender: string; text: string; time: string }>;", "messages: Array<{ sender: string; text: string; time: string; recipient?: string }>;");
content = content.replace("setMessages: React.Dispatch<React.SetStateAction<Array<{ sender: string; text: string; time: string }>>>;", "setMessages: React.Dispatch<React.SetStateAction<Array<{ sender: string; text: string; time: string; recipient?: string }>>>;");

// 3. Update <OfficeView ... /> usage inside MissionControl
content = content.replace("sessionId={sessionId} setSessionId={setSessionId}", "sessionId={sessionId} setSessionId={setSessionId} isChatExpanded={isChatExpanded} setIsChatExpanded={setIsChatExpanded}");

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Fixed OfficeView props');
