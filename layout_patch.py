import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# I need to locate the Right Sidebar Panel block.
# Let's find the start: {/* Right Sidebar Panel */}
start_marker = "{/* Right Sidebar Panel */}"
end_marker = "    </div>\n  );\n};\n\nexport default MissionControl;"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx)

new_sidebar = """{/* Right Sidebar Panel */}
      <div className={`bg-[#0c0a08] border border-[#2c2618] rounded-2xl flex shadow-2xl max-h-[calc(100vh-4rem)] overflow-hidden transition-all duration-300 ${isChatExpanded ? 'flex-1 min-w-full' : 'flex-[1.2] min-w-[380px]'}`}>
        
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 border-r border-[#2c2618]">
          {/* Header with Top Tabs */}
          <div className="flex border-b border-[#2c2618] bg-[#100e0a] items-center overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            <button 
               onClick={() => setIsChatExpanded(!isChatExpanded)}
               className="px-3 py-3 border-r border-[#2c2618] hover:bg-[#2c2618]/50 text-[#e8b040] font-bold transition-colors shrink-0"
               title={isChatExpanded ? 'Collapse Chat' : 'Expand Multi-Agent View'}
            >
               {isChatExpanded ? '>' : '<'}
            </button>
            
            <div className="flex-1 flex overflow-x-auto items-center" style={{ scrollbarWidth: 'none' }}>
              {activeTabCat === 'Teams' ? (
                <>
                  {['Leo', 'Ava'].map(t => (
                    <button key={t} onClick={() => setDirectTarget(t)} className={`px-4 py-3 text-xs font-bold transition-colors whitespace-nowrap border-r border-[#2c2618]/50 flex items-center space-x-2 ${directTarget === t ? 'text-[#e8b040] bg-[#1a1610] border-b-2 border-b-[#e8b040]' : 'text-[#6a5c40] hover:text-[#c4b894] hover:bg-[#1a1610] border-b-2 border-b-transparent'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${t === 'Leo' ? 'bg-indigo-500' : 'bg-pink-500'}`}></span>
                      <span>{t === 'Leo' ? 'Engineering Team' : 'Comms Team'}</span>
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {['Alex', 'Mia', 'Sam', 'Kai', 'Nora'].map(t => (
                    <button key={t} onClick={() => setDirectTarget(t)} className={`px-4 py-3 text-xs font-bold transition-colors whitespace-nowrap border-r border-[#2c2618]/50 flex items-center space-x-2 ${directTarget === t ? 'text-[#e8b040] bg-[#1a1610] border-b-2 border-b-[#e8b040]' : 'text-[#6a5c40] hover:text-[#c4b894] hover:bg-[#1a1610] border-b-2 border-b-transparent'}`}>
                      <span>{t}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          {isChatExpanded ? (
            <div className="flex-1 flex overflow-x-auto overflow-y-hidden bg-[#0c0a08]">
               <AgentPane agentName="Leo (Team Leader)" messages={messages.filter((m: any) => m.sender === 'User' || m.sender === 'user' || m.sender === 'Leo' || m.sender === 'leo' || m.sender === 'System')} />
               <AgentPane agentName="Alex (Coder)" messages={messages.filter((m: any) => m.recipient === 'alex' || m.sender === 'alex')} />
               <AgentPane agentName="Mia (Designer)" messages={messages.filter((m: any) => m.recipient === 'mia' || m.sender === 'mia')} />
               <AgentPane agentName="Sam (Product)" messages={messages.filter((m: any) => m.recipient === 'sam' || m.sender === 'sam')} />
            </div>
          ) : (
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
              {messages.length === 0 ? (
                <div className="text-[#6a5c40] text-sm text-center mt-10">
                  Terminal ready.
                </div>
              ) : (
                messages.filter((m: any) => m.sender === 'System' || (m.sender === 'User' && m.recipient === directTarget) || (m.sender === 'user' && m.recipient === directTarget) || m.sender.toLowerCase() === directTarget.toLowerCase() || (m.sender === 'User' && !m.recipient && directTarget === 'Leo')).map((msg: any, idx: number) => {
                  const isUser = msg.sender === 'User' || msg.sender === 'user';
                  const isSystem = msg.sender === 'System';
                  let displayName = msg.sender;
                  
                  if (isSystem) {
                    return (
                      <div key={idx} className="flex flex-col bg-[#100e0a] border border-[#2c2618] p-3 rounded-lg">
                        <span className="font-bold text-[#e8b040] mb-1 text-xs">
                          {displayName} <span className="text-[#6a5c40] font-normal text-[10px] ml-1">{msg.time}</span>
                        </span>
                        <div className="text-[#e0d8c4] text-sm leading-relaxed font-mono whitespace-pre-wrap">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className={`flex flex-col max-w-[85%] ${isUser ? 'self-end items-end' : 'self-start items-start'}`}>
                      <span className="font-bold text-[#e8b040] mb-1 text-xs">
                        {displayName} <span className="text-[#6a5c40] font-normal text-[10px] ml-1">{msg.time}</span>
                      </span>
                      <div className={`p-3 text-sm leading-relaxed font-mono whitespace-pre-wrap ${isUser ? 'bg-[#3b2d1d] text-[#e0d8c4] rounded-2xl rounded-br-sm' : 'bg-[#100e0a] border border-[#2c2618] text-[#e0d8c4] rounded-2xl rounded-bl-sm'}`}>
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 bg-[#100e0a] border-t border-[#2c2618]">
            <form onSubmit={handleSendMessage} className="flex gap-2 border border-[#2c2618] rounded bg-[#0c0a08]">
              <span className="pl-3 py-2 text-[#e8b040] text-sm font-bold">&gt;</span>
              <textarea 
                value={inputText}
                onChange={e => {
                  setInputText(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px';
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (inputText.trim()) {
                       handleSendMessage(e as any);
                       e.currentTarget.style.height = 'auto';
                    }
                  }
                }}
                placeholder="Enter a prompt..." 
                className="flex-1 bg-transparent px-2 py-2 text-sm text-[#e0d8c4] focus:outline-none font-mono resize-none"
                rows={1}
                style={{ minHeight: '32px', maxHeight: '80px', overflowY: 'auto' }}
              />
              <button type="submit" className="text-[#6a5c40] px-3 py-2 text-xs font-bold hover:text-[#e8b040] transition-colors">
                RUN
              </button>
            </form>
          </div>
        </div>
        
        {/* Vertical Tabs on the Right Side */}
        <div className="w-10 bg-[#0c0a08] flex flex-col items-center py-4 gap-6 shrink-0">
           <button 
             onClick={() => { setActiveTabCat('Agents'); setDirectTarget('Alex'); }} 
             className={`rotate-180 [writing-mode:vertical-rl] px-2 py-4 text-xs font-bold tracking-widest rounded-md whitespace-nowrap transition-colors ${activeTabCat === 'Agents' ? 'bg-[#1a1610] text-[#e8b040] shadow-inner' : 'text-[#6a5c40] hover:text-[#c4b894]'}`}
           >
             AGENTS
           </button>
           <button 
             onClick={() => { setActiveTabCat('Teams'); setDirectTarget('Leo'); }} 
             className={`rotate-180 [writing-mode:vertical-rl] px-2 py-4 text-xs font-bold tracking-widest rounded-md whitespace-nowrap transition-colors ${activeTabCat === 'Teams' ? 'bg-[#1a1610] text-[#e8b040] shadow-inner' : 'text-[#6a5c40] hover:text-[#c4b894]'}`}
           >
             TEAM
           </button>
           <button 
             className="rotate-180 [writing-mode:vertical-rl] px-2 py-4 text-xs font-bold tracking-widest rounded-md whitespace-nowrap text-[#6a5c40] hover:text-[#c4b894] transition-colors"
           >
             EXT
           </button>
        </div>

      </div>
"""

content = content[:start_idx] + new_sidebar + content[end_idx:]

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
