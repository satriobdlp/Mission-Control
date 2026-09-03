const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const stateMatch = "const [officeInputText, setOfficeInputText] = useState('');";
if (!content.includes('isChatExpanded')) {
    content = content.replace(stateMatch, "const [isChatExpanded, setIsChatExpanded] = useState(false);\n  " + stateMatch);
}

content = content.replace("Array<{ sender: string; text: string; time: string }>>", "Array<{ sender: string; text: string; time: string; recipient?: string }>>");

const agentPaneComponent = `
function AgentPane({ agentName, messages }: { agentName: string, messages: any[] }) {
    return (
        <div className="flex-1 min-w-[300px] border-r border-[#2c2618] last:border-r-0 flex flex-col h-full bg-[#0a0806]">
            <div className="py-2 px-3 border-b border-[#2c2618] bg-[#120f0b] text-[#e8b040] font-bold text-xs uppercase tracking-wider flex items-center justify-between">
                <span>{agentName}</span>
                <span className="w-2 h-2 rounded-full bg-[#3a2a20]"></span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                {messages.length === 0 ? (
                    <div className="text-[#6a5c40] text-xs italic">No internal activity yet.</div>
                ) : (
                    messages.map((msg, idx) => (
                        <div key={idx} className="flex flex-col">
                            <span className="text-[#8aac5a] text-[10px] mb-1 font-bold">{msg.time} - {msg.sender}</span>
                            <div className="text-[#e0d8c4] text-xs leading-relaxed font-mono whitespace-pre-wrap">
                                {msg.text}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
`;

if (!content.includes('function AgentPane')) {
    content = content.replace("export default function MissionControl() {", agentPaneComponent + "\nexport default function MissionControl() {");
}

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Added AgentPane and state');
