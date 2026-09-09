import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Replace CRMView
match = re.search(r'function CRMView\(\) \{.*?(?=function MemoryView\(\))', content, re.DOTALL)
if match:
    old_crm = match.group(0)
    
    new_crm = """function CRMView() {
  const [leads, setLeads] = useState<any[]>([]);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  useEffect(() => {
    fetch('/api/crm').then(res => res.json()).then(data => setLeads(data));
    fetch('/api/toggles').then(res => res.json()).then(data => setToggles(data));
  }, []);

  const handleToggle = async (e: React.MouseEvent, phone: string, currentStatus: boolean) => {
    e.stopPropagation(); // Prevent row expansion
    const newStatus = !currentStatus;
    setToggles(prev => ({ ...prev, [phone]: newStatus }));
    
    await fetch('/api/toggles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, active: newStatus })
    });
  };

  const groupedLeads = Object.values(leads.reduce((acc, lead) => {
    if (!acc[lead.name]) {
      acc[lead.name] = {
        name: lead.name,
        phone: lead.phone, // Ensure phone is captured
        topic: lead.topic,
        latestStatus: lead.status,
        latestDate: lead.date,
        messages: []
      };
    }
    acc[lead.name].messages.push(lead);
    
    if (new Date(lead.date) > new Date(acc[lead.name].latestDate)) {
      acc[lead.name].latestDate = lead.date;
      acc[lead.name].latestStatus = lead.status;
    }
    return acc;
  }, {} as Record<string, any>)).sort((a: any, b: any) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime());

  return (
    <div className="text-[#e0d8c4] flex flex-col h-full overflow-hidden">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-[#e8b040] mb-2">CRM Pipeline</h2>
        <p className="text-[#c4b894]">Manage incoming leads and human handoffs from the WhatsApp Bridge.</p>
      </header>
      
      <div className="bg-[#1c1814] border border-[#2c241c] rounded-lg overflow-hidden flex-1 flex flex-col">
        <div className="overflow-y-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#241c14] text-[#c4b894] sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Topic</th>
                <th className="px-6 py-4 font-medium">Latest Status</th>
                <th className="px-6 py-4 font-medium">Bot Active</th>
                <th className="px-6 py-4 font-medium">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2c241c]">
              {groupedLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#8a7c64]">
                    No leads yet. When Ava identifies a potential client, it will appear here.
                  </td>
                </tr>
              ) : (
                groupedLeads.map((group: any) => {
                  // Default to true if undefined
                  const isBotActive = toggles[group.phone] !== false;
                  
                  return (
                    <React.Fragment key={group.name}>
                      <tr 
                        onClick={() => setExpandedId(expandedId === group.name ? null : group.name)} 
                        className={`hover:bg-[#2a241c] transition-colors cursor-pointer ${!isBotActive ? 'opacity-60' : ''}`}
                      >
                        <td className="px-6 py-4 font-medium text-[#e0d8c4] flex items-center gap-2">
                          <span className="text-[#8a7c64] text-[10px]">{expandedId === group.name ? String.fromCharCode(9660) : String.fromCharCode(9654)}</span> {group.name}
                        </td>
                        <td className="px-6 py-4 text-[#c4b894]">{group.topic}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${group.latestStatus?.toLowerCase() === 'prospect' ? 'bg-[#3c2a1c] text-[#e8b040]' : group.latestStatus?.toLowerCase() === 'leads' ? 'bg-[#1c3c24] text-[#8aac5a]' : 'bg-[#3c1c1c] text-[#e86040]'}`}>
                            {group.latestStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={(e) => handleToggle(e, group.phone, isBotActive)}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isBotActive ? 'bg-[#8aac5a]' : 'bg-[#3c2a1c]'}`}
                          >
                            <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${isBotActive ? 'translate-x-5' : 'translate-x-1'}`} />
                          </button>
                        </td>
                        <td className="px-6 py-4 text-[#8a7c64]">
                          {new Date(group.latestDate).toLocaleDateString()} {new Date(group.latestDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </td>
                      </tr>
                      
                      {expandedId === group.name && (
                        <tr className="bg-[#181410]">
                          <td colSpan={5} className="px-6 py-6 border-l-4 border-[#e8b040]">
                            <div className="flex flex-col space-y-6 max-w-4xl">
                              <h4 className="text-[#e8b040] font-bold border-b border-[#2c241c] pb-2">Interaction History ({group.messages.length} messages)</h4>
                              
                              {group.messages.sort((a:any,b:any) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((msg: any, index: number) => (
                                <div key={index} className="flex flex-col space-y-3 bg-[#1c1814] p-4 rounded border border-[#2c241c]">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs text-[#8a7c64] font-mono">{new Date(msg.date).toLocaleString()}</span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase ${msg.status?.toLowerCase() === 'prospect' ? 'bg-[#3c2a1c] text-[#e8b040]' : msg.status?.toLowerCase() === 'leads' ? 'bg-[#1c3c24] text-[#8aac5a]' : 'bg-[#3c1c1c] text-[#e86040]'}`}>
                                      {msg.status}
                                    </span>
                                  </div>
                                  
                                  <div>
                                    <p className="text-xs text-[#8a7c64] font-bold uppercase mb-1">User ({group.name})</p>
                                    <div className="bg-[#241c14] p-3 rounded-lg text-[#e0d8c4] text-sm">
                                      {msg.userMessage || <span className="italic text-[#6a5c40]">No message recorded</span>}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <p className="text-xs text-[#8a7c64] font-bold uppercase mb-1">Agent (Ava)</p>
                                    <div className="bg-[#1c3c24]/20 border border-[#1c3c24] p-3 rounded-lg text-[#8aac5a] text-sm whitespace-pre-wrap">
                                      {msg.agentReply || <span className="italic text-[#6a5c40]">No reply recorded</span>}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
"""
    content = content.replace(old_crm, new_crm)
    with open('src/pages/index.tsx', 'w') as f:
        f.write(content)
    print("Success")
