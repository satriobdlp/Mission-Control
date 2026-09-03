const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const oldFloorplan = `<div className="flex-[3] bg-[#121214] border border-[#2c2618] rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-2xl">`;
const newFloorplan = `<div className={\`bg-[#121214] border border-[#2c2618] rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-2xl transition-all duration-300 \${isChatExpanded ? 'hidden' : 'flex-[3]'}\`}>`;

const oldSidebar = `<div className="flex-[1.2] bg-[#0c0a08] border border-[#2c2618] rounded-2xl flex flex-col shadow-2xl min-w-[380px] max-h-[calc(100vh-4rem)] overflow-hidden">`;
const newSidebar = `<div className={\`bg-[#0c0a08] border border-[#2c2618] rounded-2xl flex flex-col shadow-2xl max-h-[calc(100vh-4rem)] overflow-hidden transition-all duration-300 \${isChatExpanded ? 'flex-1 min-w-full' : 'flex-[1.2] min-w-[380px]'}\`}>`;

const oldHeader = `        {/* Header */}
        <div className="flex border-b border-[#2c2618] bg-[#100e0a]">
          <div className="flex-1 py-3 px-4 text-xs font-bold text-[#e8b040] flex items-center space-x-2">`;
const newHeader = `        {/* Header */}
        <div className="flex border-b border-[#2c2618] bg-[#100e0a] items-center">
          <button 
             onClick={() => setIsChatExpanded(!isChatExpanded)}
             className="px-3 py-3 border-r border-[#2c2618] hover:bg-[#2c2618]/50 text-[#e8b040] font-bold transition-colors"
             title={isChatExpanded ? 'Collapse Chat' : 'Expand Multi-Agent View'}
          >
             {isChatExpanded ? '>' : '<'}
          </button>
          <div className="flex-1 py-3 px-4 text-xs font-bold text-[#e8b040] flex items-center space-x-2">`;

content = content.replace(oldFloorplan, newFloorplan);
content = content.replace(oldSidebar, newSidebar);
content = content.replace(oldHeader, newHeader);

const oldChatLoop = `        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="text-[#6a5c40] text-xs text-center mt-10">
              Terminal ready.
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className="flex flex-col bg-[#100e0a] border border-[#2c2618] p-3 rounded-lg">
                <span className="font-bold text-[#e8b040] text-[10px] mb-1">{msg.time} - {msg.sender}</span>
                <div className="text-[#e0d8c4] text-xs leading-relaxed font-mono whitespace-pre-wrap">
                  {msg.text}
                </div>
              </div>
            ))
          )}
        </div>`;

const newChatLoop = `        {/* Chat History */}
        {isChatExpanded ? (
          <div className="flex-1 flex overflow-x-auto overflow-y-hidden bg-[#0c0a08]">
             <AgentPane agentName="Leo (Team Leader)" messages={messages.filter((m: any) => m.sender === 'user' || m.sender === 'leo' || m.sender === 'System')} />
             <AgentPane agentName="Alex (Coder)" messages={messages.filter((m: any) => m.recipient === 'alex' || m.sender === 'alex')} />
             <AgentPane agentName="Mia (Designer)" messages={messages.filter((m: any) => m.recipient === 'mia' || m.sender === 'mia')} />
             <AgentPane agentName="Sam (Product)" messages={messages.filter((m: any) => m.recipient === 'sam' || m.sender === 'sam')} />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {messages.length === 0 ? (
              <div className="text-[#6a5c40] text-xs text-center mt-10">
                Terminal ready.
              </div>
            ) : (
              // In collapsed mode, only show messages involving Leo, System, or the User
              messages.filter((m: any) => m.sender === 'user' || m.sender === 'leo' || m.sender === 'System').map((msg: any, idx: number) => (
                <div key={idx} className="flex flex-col bg-[#100e0a] border border-[#2c2618] p-3 rounded-lg">
                  <span className="font-bold text-[#e8b040] text-[10px] mb-1">{msg.time} - {msg.sender}</span>
                  <div className="text-[#e0d8c4] text-xs leading-relaxed font-mono whitespace-pre-wrap">
                    {msg.text}
                  </div>
                </div>
              ))
            )}
          </div>
        )}`;

content = content.replace(oldChatLoop, newChatLoop);

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Updated render layout');
