with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

crm_view_old = """function CRMView() {
  const [leads, setLeads] = useState<any[]>([]);
  
  useEffect(() => {
    fetch('/api/crm').then(res => res.json()).then(data => setLeads(data));
  }, []);"""

crm_view_new = """function CRMView() {
  const [leads, setLeads] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  useEffect(() => {
    fetch('/api/crm').then(res => res.json()).then(data => setLeads(data));
  }, []);"""

content = content.replace(crm_view_old, crm_view_new)


table_body_old = """              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#8a7c64]">
                    No leads yet. When Ava identifies a potential client, it will appear here.
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <tr key={lead.id} className="hover:bg-[#2a241c] transition-colors">
                    <td className="px-6 py-4 font-medium text-[#e0d8c4]">{lead.name}</td>
                    <td className="px-6 py-4 text-[#8aac5a] font-mono">{lead.phone}</td>
                    <td className="px-6 py-4 text-[#c4b894]">{lead.topic}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${lead.status === 'New' ? 'bg-[#3c2a1c] text-[#e8b040]' : lead.status === 'Human Handoff' ? 'bg-[#3c1c1c] text-[#e86040]' : 'bg-[#1c3c24] text-[#8aac5a]'}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#8a7c64]">
                      {new Date(lead.date).toLocaleDateString()} {new Date(lead.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </td>
                  </tr>
                ))
              )}"""

table_body_new = """              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#8a7c64]">
                    No leads yet. When Ava identifies a potential client, it will appear here.
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <React.Fragment key={lead.id}>
                    <tr 
                      onClick={() => setExpandedId(expandedId === lead.id ? null : lead.id)} 
                      className="hover:bg-[#2a241c] transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 font-medium text-[#e0d8c4]">{lead.name}</td>
                      <td className="px-6 py-4 text-[#8aac5a] font-mono">{lead.phone}</td>
                      <td className="px-6 py-4 text-[#c4b894]">{lead.topic}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${lead.status === 'New' ? 'bg-[#3c2a1c] text-[#e8b040]' : lead.status === 'Human Handoff' ? 'bg-[#3c1c1c] text-[#e86040]' : 'bg-[#1c3c24] text-[#8aac5a]'}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#8a7c64]">
                        {new Date(lead.date).toLocaleDateString()} {new Date(lead.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                    </tr>
                    {expandedId === lead.id && (
                      <tr className="bg-[#181410]">
                        <td colSpan={5} className="px-6 py-6 border-l-4 border-[#e8b040]">
                          <div className="flex flex-col space-y-4 max-w-4xl">
                            <div>
                              <p className="text-xs text-[#8a7c64] font-bold uppercase mb-1">User Message</p>
                              <div className="bg-[#241c14] p-3 rounded-lg text-[#e0d8c4] text-sm">
                                {lead.userMessage || <span className="italic text-[#6a5c40]">No message recorded</span>}
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-[#8a7c64] font-bold uppercase mb-1">Agent Reply (Ava)</p>
                              <div className="bg-[#1c3c24]/20 border border-[#1c3c24] p-3 rounded-lg text-[#8aac5a] text-sm whitespace-pre-wrap">
                                {lead.agentReply || <span className="italic text-[#6a5c40]">No reply recorded</span>}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}"""

content = content.replace(table_body_old, table_body_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
