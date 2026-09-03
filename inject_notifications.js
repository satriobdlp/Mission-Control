const fs = require('fs');

let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// 1. Add AppNotification interface
if (!content.includes('export interface AppNotification')) {
  content = content.replace(
    'export interface Task {',
    `export interface AppNotification {\n  id: string;\n  title: string;\n  message: string;\n  type: 'info' | 'success' | 'agent';\n  read: boolean;\n  timestamp: number;\n}\n\nexport interface Task {`
  );
}

// 2. Add State and addNotification
if (!content.includes('const [notifications, setNotifications] = useState<AppNotification[]>')) {
  content = content.replace(
    'const [isChatExpanded, setIsChatExpanded] = useState(false);',
    `const [isChatExpanded, setIsChatExpanded] = useState(false);\n  const [notifications, setNotifications] = useState<AppNotification[]>([]);\n  const [toasts, setToasts] = useState<AppNotification[]>([]);\n  const [showNotifPanel, setShowNotifPanel] = useState(false);\n\n  const addNotification = (title: string, message: string, type: AppNotification['type'] = 'info') => {\n    const newNotif: AppNotification = {\n      id: Date.now().toString() + Math.random().toString(),\n      title,\n      message,\n      type,\n      read: false,\n      timestamp: Date.now()\n    };\n    setNotifications(prev => [newNotif, ...prev]);\n    setToasts(prev => [newNotif, ...prev]);\n    \n    setTimeout(() => {\n      setToasts(prev => prev.filter(t => t.id !== newNotif.id));\n    }, 4000);\n  };\n`
  );
}

// 3. Inject addNotification to executeAgentCommand
content = content.replace(
  'executeAgentCommand(agentName, taskText, setMessages, setAgents, agents, sessionId, setTasks, taskId, isTask);',
  'executeAgentCommand(agentName, taskText, setMessages, setAgents, agents, sessionId, setTasks, taskId, isTask, addNotification);'
);

// 4. Inject Bell Icon into header
const headerTarget = '<select className="bg-[#181410] border border-[#2c2618] text-[#e0d8c4] text-sm rounded-lg px-3 py-2 outline-none focus:border-white/20">';
const bellHtml = `
                  <div className="relative">
                    <button onClick={() => setShowNotifPanel(!showNotifPanel)} className="relative p-2 text-[#c4b894] hover:text-[#e0d8c4] transition-colors rounded-full hover:bg-[#2c2618]">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                      {notifications.filter(n => !n.read).length > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#121214]"></span>
                      )}
                    </button>
                    {showNotifPanel && (
                      <div className="absolute right-0 mt-2 w-80 bg-[#120f0b] border border-[#2c2618] rounded-xl shadow-2xl z-[100] overflow-hidden flex flex-col">
                        <div className="px-4 py-3 border-b border-[#2c2618] flex justify-between items-center bg-[#0a0806]">
                          <h3 className="text-xs font-bold text-[#e0d8c4] uppercase tracking-wider">Notifications</h3>
                          <button onClick={() => setNotifications(prev => prev.map(n => ({...n, read: true})))} className="text-[10px] text-[#8c8266] hover:text-[#e0d8c4]">Mark all read</button>
                        </div>
                        <div className="max-h-96 overflow-y-auto custom-scrollbar flex flex-col">
                          {notifications.length === 0 ? (
                            <div className="p-6 text-center text-xs text-[#8c8266]">No notifications yet.</div>
                          ) : (
                            notifications.map(n => (
                              <div key={n.id} className={\`p-4 border-b border-[#2c2618] flex items-start space-x-3 transition-colors \${!n.read ? 'bg-[#1a1610]' : 'hover:bg-[#16120d]'}\`}>
                                <div className={\`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 \${!n.read ? 'bg-red-500' : 'bg-transparent'}\`}></div>
                                <div>
                                  <p className="text-xs font-bold text-[#e0d8c4] mb-0.5">{n.title}</p>
                                  <p className="text-xs text-[#c4b894] leading-relaxed">{n.message}</p>
                                  <p className="text-[10px] text-[#6a5c40] mt-2">{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <select className="bg-[#181410] border border-[#2c2618] text-[#e0d8c4] text-sm rounded-lg px-3 py-2 outline-none focus:border-white/20">
`;

if (!content.includes('ShowNotifPanel')) {
  content = content.replace(headerTarget, bellHtml);
}

// 5. Inject Toasts Container
const toastHtml = `
        {/* Toasts */}
        <div className="fixed top-20 right-6 z-[100] flex flex-col gap-3 pointer-events-none w-80">
          {toasts.map(toast => (
            <div key={toast.id} className="pointer-events-auto bg-[#181410] border border-[#2c2618] rounded-xl p-4 shadow-2xl flex items-start space-x-3 animate-slide-in-right relative">
              <div className="w-6 h-6 rounded-full bg-[#1e2e1e] border border-[#2e4a2e] flex items-center justify-center flex-shrink-0 mt-0.5 text-[#4ade80]">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              </div>
              <div className="flex-1 pr-4">
                <p className="text-xs font-bold text-[#e0d8c4] mb-0.5">{toast.title}</p>
                <p className="text-[11px] text-[#c4b894] leading-relaxed">{toast.message}</p>
              </div>
              <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="absolute top-3 right-3 text-[#6a5c40] hover:text-[#e0d8c4] transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
`;
content = content.replace('      </div>\n    );\n  };\n', toastHtml + '  };\n');


fs.writeFileSync('src/pages/index.tsx', content);
console.log('Injected Notification center to index.tsx');
