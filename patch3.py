with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

decl_start = "agentProfiles: Record<string, TeamMember>;\n}) => {\n  const chatEndRef = useRef<HTMLDivElement>(null);"
decl_end = "agentProfiles: Record<string, TeamMember>;\n}) => {\n  const [directTarget, setDirectTarget] = useState<string>('Leo');\n  const [activeTabCat, setActiveTabCat] = useState<'Teams'|'Agents'>('Teams');\n  const chatEndRef = useRef<HTMLDivElement>(null);"
content = content.replace(decl_start, decl_end)

assign_task_orig = "setMessages(prev => [...prev, { sender: 'User', text: taskText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);"
assign_task_new = "setMessages(prev => [...prev, { sender: 'User', text: taskText, recipient: targetAgent, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);"
content = content.replace(assign_task_orig, assign_task_new)

target_orig = "if (!targetAgent) {\n      targetAgent = 'Leo';\n    }"
target_new = "if (!targetAgent) {\n      targetAgent = directTarget;\n    }"
content = content.replace(target_orig, target_new)

header_orig = """{/* Header */}
        <div className="flex border-b border-[#2c2618] bg-[#100e0a] items-center">
          <button 
             onClick={() => setIsChatExpanded(!isChatExpanded)}
             className="px-3 py-3 border-r border-[#2c2618] hover:bg-[#2c2618]/50 text-[#e8b040] font-bold transition-colors"
             title={isChatExpanded ? 'Collapse Chat' : 'Expand Multi-Agent View'}
          >
             {isChatExpanded ? '>' : '<'}
          </button>
          <div className="flex-1 py-3 px-4 text-xs font-bold text-[#e8b040] flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#8aac5a] animate-pulse"></span>
            <span>Agentic Office</span>
          </div>
        </div>"""

header_new = """{/* Header with Bit Office style tabs */}
        <div className="flex border-b border-[#2c2618] bg-[#100e0a] items-center overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          <button 
             onClick={() => setIsChatExpanded(!isChatExpanded)}
             className="px-3 py-3 border-r border-[#2c2618] hover:bg-[#2c2618]/50 text-[#e8b040] font-bold transition-colors shrink-0"
             title={isChatExpanded ? 'Collapse Chat' : 'Expand Multi-Agent View'}
          >
             {isChatExpanded ? '>' : '<'}
          </button>
          
          <div className="flex items-center px-2 py-1.5 border-r border-[#2c2618] shrink-0 h-full gap-1">
             <button onClick={() => { setActiveTabCat('Teams'); setDirectTarget('Leo'); }} className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${activeTabCat === 'Teams' ? 'bg-[#e8b040] text-[#0a0806]' : 'text-[#6a5c40] hover:text-[#c4b894] hover:bg-[#2c2618]/50'}`}>Teams</button>
             <button onClick={() => { setActiveTabCat('Agents'); setDirectTarget('Alex'); }} className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${activeTabCat === 'Agents' ? 'bg-[#e8b040] text-[#0a0806]' : 'text-[#6a5c40] hover:text-[#c4b894] hover:bg-[#2c2618]/50'}`}>Agents</button>
          </div>
          
          <div className="flex-1 flex overflow-x-auto items-center" style={{ scrollbarWidth: 'none' }}>
            {activeTabCat === 'Teams' ? (
              <>
                {['Leo', 'Ava'].map(t => (
                  <button key={t} onClick={() => setDirectTarget(t)} className={`px-4 py-3 text-xs font-bold transition-colors whitespace-nowrap border-r border-[#2c2618]/50 flex items-center space-x-2 ${directTarget === t ? 'text-[#e8b040] bg-[#1a1610]' : 'text-[#6a5c40] hover:text-[#c4b894] hover:bg-[#1a1610]'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${t === 'Leo' ? 'bg-indigo-500' : 'bg-pink-500'}`}></span>
                    <span>{t === 'Leo' ? 'Engineering Team' : 'Comms Team'}</span>
                  </button>
                ))}
              </>
            ) : (
              <>
                {['Alex', 'Mia', 'Sam', 'Kai', 'Nora'].map(t => (
                  <button key={t} onClick={() => setDirectTarget(t)} className={`px-4 py-3 text-xs font-bold transition-colors whitespace-nowrap border-r border-[#2c2618]/50 flex items-center space-x-2 ${directTarget === t ? 'text-[#e8b040] bg-[#1a1610]' : 'text-[#6a5c40] hover:text-[#c4b894] hover:bg-[#1a1610]'}`}>
                    <span>{t}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        </div>"""
content = content.replace(header_orig, header_new)

filter_orig = "messages.filter((m: any) => m.sender === 'User' || m.sender === 'user' || m.sender === 'Leo' || m.sender === 'leo' || m.sender === 'System')"
filter_new = "messages.filter((m: any) => m.sender === 'System' || (m.sender === 'User' && m.recipient === directTarget) || (m.sender === 'user' && m.recipient === directTarget) || m.sender.toLowerCase() === directTarget.toLowerCase() || (m.sender === 'User' && !m.recipient && directTarget === 'Leo'))"
content = content.replace(filter_orig, filter_new)
content = content.replace("displayName = 'Leo (Team Leader)';", "displayName = msg.sender;")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
