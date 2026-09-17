import { getInitialAgents, teamConfig, TeamMember } from '../config/teamConfig';
import React, { useState, useEffect, useRef } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { executeAgentCommand } from '@/lib/agentExecutor';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'agent';
  read: boolean;
  timestamp: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'recurring' | 'backlog' | 'in-progress' | 'review' | 'done';
  tag?: string;
  assignee?: string;
  deadline?: number; // timestamp in ms
  createdAt?: number; // timestamp in ms (internal, user never sees)
  activities?: { text: string; timestamp: number }[];
  comments?: { author: string; text: string; timestamp: number }[];
}

export interface LiveActivity {
  id: string;
  agentName: string;
  text: string;
  timestamp: number;
  type: 'activity' | 'comment' | 'status_change' | 'delegated';
}

export interface Agent {
  id: string;
  name: string;
  avatar: React.ReactNode;
  desk: { col: number; row: number };
  status: 'idle' | 'working' | 'wandering' | 'lead';
  currentMessage?: string;
  skin?: string;
  hair?: string;
  shirt?: string;
  seed?: number;
}

// -- NEW TEAM VIEW COMPONENTS --
const TeamView = ({ 
  profiles, 
  onEditRoleCard 
}: { 
  profiles: Record<string, TeamMember>,
  onEditRoleCard: (id: string) => void 
}) => {
  const leo = profiles['leo'];
  const team = [profiles['alex'], profiles['mia'], profiles['sam']].filter(Boolean);

  return (
    <div className="flex-1 flex flex-col p-10 bg-[#0c0a08] overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full text-center mb-12 mt-12">
        <div className="inline-block bg-[#12100d] border border-[#2c2618] rounded-xl px-6 py-3 mb-8 shadow-sm">
          <p className="text-[#8c8266] italic font-serif tracking-wide">
            "An autonomous organization of AI agents that does work for me and produces value 24/7"
          </p>
        </div>
        <h1 className="text-4xl font-bold text-[#e0d8c4] mb-4">Meet the Team</h1>
        <p className="text-[#8c8266] text-sm max-w-2xl mx-auto leading-relaxed">
          4 AI agents across 3 specializations, each with a real role and a real personality. 
          We wanted to see what happens when AI doesn't just answer questions — but actually runs a company. 
          Code features. Design interfaces. Ship products. All without being told what to do.
        </p>
      </div>

      <div className="flex flex-col items-center pb-20">
        {/* Top Node (Leo) */}
        {leo && (
          <div className="relative">
            <AgentCard member={leo} onEdit={() => onEditRoleCard(leo.id)} />
            <div className="absolute left-1/2 bottom-[-40px] w-[1px] h-[40px] bg-[#2c2618]"></div>
          </div>
        )}

        {/* Horizontal Connector */}
        <div className="mt-[40px] flex flex-col items-center w-full">
          <div className="flex items-center w-full max-w-2xl justify-center mb-6 text-[#8c8266] text-xs uppercase tracking-widest font-bold">
            <div className="flex-1 h-[1px] bg-[#2c2618] w-48"></div>
            <span className="px-4 flex items-center space-x-2">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>
              <span>Product & Engineering</span>
            </span>
            <div className="flex-1 h-[1px] bg-[#2c2618] w-48"></div>
          </div>

          {/* Bottom Nodes */}
          <div className="w-full max-w-full overflow-x-auto custom-scrollbar pb-6 px-4">
            <div className="flex space-x-6 w-max mx-auto">
              {team.map(member => (
                <div key={member.id} className="relative">
                  <AgentCard member={member} onEdit={() => onEditRoleCard(member.id)} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AgentCard = ({ member, onEdit }: { member: TeamMember, onEdit: () => void }) => {
  return (
    <div 
      onClick={onEdit}
      className="w-[360px] bg-[#120f0b] border border-[#2c2618] rounded-xl p-6 relative group transition-all duration-300 hover:border-[#8aac5a] hover:shadow-[0_0_15px_rgba(138,172,90,0.1)] flex flex-col h-[220px] cursor-pointer"
    >
      <div className="flex items-start space-x-4 mb-3">
        <div className="w-12 h-12 rounded-xl bg-[#181410] border border-[#2c2618] flex items-center justify-center shrink-0 overflow-hidden">
          <AgentAvatar type={member.avatarType as any} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[#e0d8c4]">{member.name}</h3>
          <p className="text-[#8c8266] text-xs tracking-wider uppercase mb-2">{member.title}</p>
        </div>
      </div>
      
      <p className="text-[#6a5c40] text-[13px] leading-relaxed line-clamp-2 flex-1">
        {member.description}
      </p>

      <div className="flex flex-wrap gap-2 mb-2">
        {member.tags.map((tag, i) => (
          <span key={i} className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded">
            {tag}
          </span>
        ))}
      </div>

      <div 
        className="absolute bottom-4 right-4 text-[10px] text-[#e0d8c4] tracking-widest uppercase flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-300"
      >
        <span>Role Card</span>
        <span>&rarr;</span>
      </div>
    </div>
  );
};
const TeamMemberModal = ({
  member,
  onSave,
  onClose
}: {
  member: TeamMember;
  onSave: (updated: TeamMember) => void;
  onClose: () => void;
}) => {
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'AGENTS.md' | 'SOUL.md'>('PROFILE');
  const [name, setName] = useState(member.name);
  const [title, setTitle] = useState(member.title);
  const [description, setDescription] = useState(member.description);
  const [tagsStr, setTagsStr] = useState(member.tags.join(', '));
  const [skillset, setSkillset] = useState(member.skillset || (member.personality ? '' : member.systemPrompt) || '');
  const [personality, setPersonality] = useState(member.personality || '');

  const handleSave = async () => {
    onSave({
      ...member,
      name,
      title,
      description,
      tags: tagsStr.split(',').map(t => t.trim()).filter(Boolean),
      skillset,
      personality,
      systemPrompt: (skillset + '\n\n' + personality).trim()
    });

    try {
      await fetch('/api/saveAgentProfile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName: member.id, skillset, personality })
      });
    } catch (e) {
      console.error('Failed to save profile to disk', e);
    }
  };

  const activeContent = activeTab === 'AGENTS.md' ? skillset : personality;
  const setActiveContent = activeTab === 'AGENTS.md' ? setSkillset : setPersonality;

  return (
    <div className="bg-[#121315] border border-[#2c2c2f] rounded-xl w-full max-w-4xl shadow-2xl flex flex-col h-[85vh] text-[#d4d4d4] font-sans">
      {/* Header */}
      <div className="px-6 py-4 flex justify-between items-start border-b border-[#2c2c2f]">
        <div>
          <h2 className="text-[#a0a0a0] text-xs font-bold tracking-widest uppercase mb-1">CORE FILES</h2>
          <p className="text-[#707070] text-[13px]">Bootstrap persona, identity, and tool guidance. Workspace: C:\\Mission Control\\agents\\{member.id}</p>
        </div>
        <button onClick={onClose} className="px-4 py-1.5 bg-[#252528] hover:bg-[#303035] text-[#d4d4d4] rounded text-[13px] border border-[#3c3c3f] transition-colors">
          Close
        </button>
      </div>

      {/* Tabs */}
      <div className="px-6 flex items-center space-x-6 border-b border-[#2c2c2f] text-[13px] font-bold">
        {['PROFILE', 'AGENTS.md', 'SOUL.md'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`py-3 relative uppercase tracking-wider ${activeTab === tab ? 'text-[#e4e4e4]' : 'text-[#808080] hover:text-[#a0a0a0]'}`}
          >
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#d34a4a]"></div>}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden flex flex-col p-6">
        {activeTab === 'PROFILE' ? (
          <div className="space-y-6 overflow-y-auto custom-scrollbar h-full pr-2">
            <div>
              <label className="block text-[#a0a0a0] text-xs font-bold uppercase tracking-wider mb-2">Agent Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)}
                className="w-full bg-[#1e1e21] border border-[#3c3c3f] rounded px-4 py-2 text-[#e0e0e0] focus:outline-none focus:border-[#d34a4a] text-sm"
              />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-xs font-bold uppercase tracking-wider mb-2">Role Title</label>
              <input 
                type="text" 
                value={title} 
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-[#1e1e21] border border-[#3c3c3f] rounded px-4 py-2 text-[#e0e0e0] focus:outline-none focus:border-[#d34a4a] text-sm"
              />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-xs font-bold uppercase tracking-wider mb-2">Description</label>
              <textarea 
                value={description} 
                onChange={e => setDescription(e.target.value)}
                className="w-full bg-[#1e1e21] border border-[#3c3c3f] rounded px-4 py-2 text-[#e0e0e0] focus:outline-none focus:border-[#d34a4a] text-sm min-h-[60px]"
              />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-xs font-bold uppercase tracking-wider mb-2">Skills / Tags (comma separated)</label>
              <input 
                type="text" 
                value={tagsStr} 
                onChange={e => setTagsStr(e.target.value)}
                className="w-full bg-[#1e1e21] border border-[#3c3c3f] rounded px-4 py-2 text-[#e0e0e0] focus:outline-none focus:border-[#d34a4a] text-sm"
              />
            </div>
            <div className="pt-4 flex justify-end">
              <button 
                onClick={handleSave}
                className="px-6 py-2 bg-[#d34a4a] hover:bg-[#eb5858] text-white rounded text-sm font-bold transition-colors shadow-lg shadow-red-900/20"
              >
                Save Profile
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <p className="text-[#808080] font-mono text-[11px] mb-4">C:\\Mission Control\\agents\\{member.id}\\{activeTab}</p>
            <div className="flex justify-between items-end mb-2">
              <span className="text-[#a0a0a0] text-[13px] font-bold">Content</span>
              <div className="flex space-x-3 text-[13px]">
                <button className="text-[#808080] hover:text-[#d4d4d4] flex items-center space-x-1 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  <span>Preview</span>
                </button>
                <button 
                  onClick={() => setActiveContent(activeTab === 'AGENTS.md' ? member.skillset || '' : member.personality || '')}
                  className="text-[#808080] hover:text-[#d4d4d4] transition-colors"
                >
                  Reset
                </button>
                <button 
                  onClick={handleSave}
                  className="px-5 py-1.5 bg-[#b33a3a] hover:bg-[#d34a4a] text-[#f0f0f0] rounded border border-[#8a2a2a] transition-colors font-medium shadow-lg shadow-red-900/20"
                >
                  Save
                </button>
              </div>
            </div>
            <textarea 
              value={activeContent} 
              onChange={e => setActiveContent(e.target.value)}
              className="flex-1 w-full bg-[#1e1e21] border border-[#3c3c3f] rounded-lg p-4 text-[#d4d4d4] focus:outline-none focus:border-[#505055] font-mono text-[13px] leading-relaxed custom-scrollbar resize-none"
              spellCheck="false"
            />
          </div>
        )}
      </div>
    </div>
  );
};
// -- END NEW TEAM VIEW COMPONENTS --

const STORAGE_KEY = 'mission-control-tasks-v3';

const ModalWrapper = ({ isOpen, onClose, children, zIndex = 50 }: { isOpen: boolean; onClose: () => void; children: React.ReactNode; zIndex?: number }) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [cachedChildren, setCachedChildren] = useState(children);

  useEffect(() => {
    if (isOpen) {
      setCachedChildren(children);
      setIsRendered(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => setIsRendered(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, children]);

  if (!isRendered) return null;

  return (
    <div 
      className={`fixed inset-0 flex items-center justify-center p-4 transition-all duration-200 ease-out`}
      style={{ 
        zIndex, 
        backgroundColor: isVisible ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0)',
        backdropFilter: isVisible ? 'blur(12px)' : 'blur(0px)'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={`transition-all duration-200 ease-out transform w-full flex justify-center ${isVisible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
        {cachedChildren}
      </div>
    </div>
  );
};

function AgentPane({ agentName, messages }: { agentName: string, messages: any[] }) {
    const endRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!containerRef.current) return;
        const { scrollHeight, scrollTop, clientHeight } = containerRef.current;
        if (scrollHeight - scrollTop <= clientHeight + 150) {
            endRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    return (
        <div className="flex-1 min-w-[300px] border-r border-[#2c2618] last:border-r-0 flex flex-col h-full bg-[#0a0806]">
            <div className="py-2 px-3 border-b border-[#2c2618] bg-[#120f0b] text-[#e8b040] font-bold text-sm uppercase tracking-wider flex items-center justify-between">
                <span>{agentName}</span>
                <span className="w-2 h-2 rounded-full bg-[#3a2a20]"></span>
            </div>
            <div ref={containerRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
                {messages.length === 0 ? (
                    <div className="text-[#6a5c40] text-sm italic">No internal activity yet.</div>
                ) : (
                    messages.map((msg, idx) => (
                        <div key={idx} className="flex flex-col">
                            <span className="text-[#8aac5a] text-xs mb-1 font-bold">{msg.time} - {msg.sender}</span>
                            <div className="text-[#e0d8c4] text-sm leading-relaxed font-mono whitespace-pre-wrap">
                                {msg.text}
                            </div>
                        </div>
                    ))
                )}
                <div ref={endRef} />
            </div>
        </div>
    );
}


const ConnectionsManager = ({ apiKeys, setApiKeys, saveToBackend }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<any>(null);
  
  const [editLabel, setEditLabel] = useState('');
  const [editKeyStr, setEditKeyStr] = useState('');
  const [editProvider, setEditProvider] = useState('gemini');
  const [testingStatus, setTestingStatus] = useState<'idle'|'testing'|'valid'|'invalid'>('idle');

  const openAddModal = () => {
    setEditingKey(null);
    setEditLabel('');
    setEditKeyStr('');
    setEditProvider('gemini');
    setTestingStatus('idle');
    setIsModalOpen(true);
  };

  const openEditModal = (k: any) => {
    setEditingKey(k);
    setEditLabel(k.label);
    setEditKeyStr(''); // Blank because it's masked
    setEditProvider(k.provider || 'gemini');
    setTestingStatus('idle');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveConnection = async () => {
    let updatedKeys = [...apiKeys];
    if (editingKey) {
      updatedKeys = updatedKeys.map(k => {
        if (k.id === editingKey.id) {
          return { 
            ...k, 
            label: editLabel, 
            provider: editProvider,
            key: editKeyStr ? editKeyStr : k.key,
            isMasked: editKeyStr ? false : k.isMasked
          };
        }
        return k;
      });
    } else {
      if (!editKeyStr) return; // Need a key for new connections
      updatedKeys.push({
        id: Date.now().toString(),
        label: editLabel || 'New Connection',
        provider: editProvider,
        key: editKeyStr,
        isActive: true,
        isMasked: false
      });
    }
    setApiKeys(updatedKeys);
    closeModal();
    // Trigger backend save
    saveToBackend(updatedKeys);
  };

  const handleDelete = (id: string) => {
    const updated = apiKeys.filter((k:any) => k.id !== id);
    setApiKeys(updated);
    saveToBackend(updated);
  };

  const toggleActive = (id: string) => {
    const updated = apiKeys.map((k:any) => k.id === id ? { ...k, isActive: !k.isActive } : k);
    setApiKeys(updated);
    saveToBackend(updated);
  };

  const testCurrentForm = async () => {
    setTestingStatus('testing');
    try {
      const payload: any = { provider: editProvider };
      if (editKeyStr) {
        payload.key = editKeyStr;
      } else if (editingKey && editingKey.id) {
        payload.id = editingKey.id;
      } else {
        setTestingStatus('invalid');
        return;
      }

      const res = await fetch('/api/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setTestingStatus(data.valid ? 'valid' : 'invalid');
    } catch {
      setTestingStatus('invalid');
    }
  };

  return (
    <div className="bg-[#121110] border border-[#2a2620] rounded-xl p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-[#e0d8c4]">Connections</h2>
      </div>

      <div className="space-y-4 mb-6">
        {apiKeys.length === 0 && <p className="text-[#8a7c60] text-sm italic">No API connections added yet.</p>}
        {apiKeys.map((k: any, index: number) => (
          <div key={k.id} className="flex items-center justify-between p-4 bg-[#1c1815] border border-[#2a2620] rounded-lg">
            <div className="flex items-center space-x-4">
              <svg className="w-5 h-5 text-[#8a7c60]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <div>
                <p className="text-[#e0d8c4] font-medium text-sm">{k.label}</p>
                <div className="flex items-center space-x-3 mt-1">
                  <div className="flex items-center space-x-1">
                    <div className={`w-2 h-2 rounded-full ${k.isActive ? 'bg-[#8aac5a]' : 'bg-[#6a5c40]'}`}></div>
                    <span className={`text-xs ${k.isActive ? 'text-[#8aac5a]' : 'text-[#6a5c40]'}`}>{k.isActive ? 'active' : 'inactive'}</span>
                  </div>
                  <span className="text-xs bg-[#2a2620] text-[#c4b894] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">{k.provider || 'Gemini'}</span>
                  <span className="text-xs text-[#8a7c60]">#{index + 1}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <button onClick={() => openEditModal(k)} className="flex flex-col items-center text-[#8a7c60] hover:text-[#e8b040] transition-colors">
                <svg className="w-4 h-4 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                <span className="text-[10px]">Edit</span>
              </button>
              <button onClick={() => handleDelete(k.id)} className="flex flex-col items-center text-[#ff5f56] hover:text-red-400 transition-colors">
                <svg className="w-4 h-4 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                <span className="text-[10px]">Delete</span>
              </button>
              
              <button onClick={() => toggleActive(k.id)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${k.isActive ? 'bg-[#8aac5a]' : 'bg-[#2a2620]'}`}>
                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${k.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={openAddModal} className="bg-[#2a2620] hover:bg-[#3d3730] text-white border border-[#3d3730] px-5 py-2 rounded-md text-sm font-bold flex items-center transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
        Add
      </button>

      {/* Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#1c1815] border border-[#2a2620] rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-[#e0d8c4] mb-6">{editingKey ? 'Edit Connection' : 'Add Connection'}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#e0d8c4] mb-2">Name</label>
                <input 
                  type="text" 
                  value={editLabel} 
                  onChange={e => setEditLabel(e.target.value)} 
                  placeholder="e.g. Workspace Gemini Key"
                  className="w-full bg-[#121110] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#e0d8c4] mb-2">Provider</label>
                <select 
                  value={editProvider} 
                  onChange={e => setEditProvider(e.target.value)} 
                  className="w-full bg-[#121110] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56]"
                >
                  <option value="gemini">Gemini</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="openai">OpenAI</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#e0d8c4] mb-2">API Key</label>
                <input 
                  type="text" 
                  value={editKeyStr} 
                  onChange={e => setEditKeyStr(e.target.value)} 
                  placeholder={editingKey && editingKey.isMasked ? "Leave blank to keep existing key..." : "Paste API key here..."}
                  className="w-full bg-[#121110] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] font-mono"
                />
              </div>

              <div className="flex items-center space-x-4 pt-4">
                <button onClick={testCurrentForm} className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors">Test Connection</button>
                {testingStatus === 'testing' && <span className="text-xs font-bold text-[#e8b040]">Testing...</span>}
                {testingStatus === 'valid' && <span className="text-xs font-bold text-[#8aac5a] bg-[#1a2e1a] px-2 py-1 rounded">Valid</span>}
                {testingStatus === 'invalid' && <span className="text-xs font-bold text-[#ff5f56] bg-[#3a1a1a] px-2 py-1 rounded">Invalid</span>}
              </div>

              <div className="flex justify-start space-x-4 pt-6 mt-4 border-t border-[#2a2620]">
                <button onClick={handleSaveConnection} className="bg-[#e8b040] hover:brightness-110 text-[#0c0a08] px-8 py-2 rounded-md text-sm font-bold transition-colors">Save</button>
                <button onClick={closeModal} className="text-[#8a7c60] hover:text-white px-4 py-2 text-sm font-bold transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


const AgentsConfigView = () => {
  const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
  const [availableProviders, setAvailableProviders] = useState<{id: string, name: string}[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  const providerModels: Record<string, {id: string, name: string}[]> = {
    gemini: [
      { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash' },
      { id: 'gemini-3.7-flash', name: 'Gemini 3.7 Flash' },
      { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash' },
      { id: 'gemini-3.1-pro', name: 'Gemini 3.1 Pro' },
      { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6' },
      { id: 'claude-opus-4-6-thinking', name: 'Claude Opus 4.6' },
      { id: 'gpt-oss-120b-medium', name: 'GPT-OSS 120B' },
    ],
    gemini_studio: [
      { id: 'gemini-1.5-pro-latest', name: 'Gemini 1.5 Pro' },
      { id: 'gemini-1.5-flash-latest', name: 'Gemini 1.5 Flash' },
      { id: 'gemini-1.0-pro', name: 'Gemini 1.0 Pro' }
    ],
    anthropic: [
      { id: 'claude-3-5-sonnet-20240620', name: 'Claude 3.5 Sonnet' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku' }
    ],
    openai: [
      { id: 'gpt-4o', name: 'GPT-4o' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
    ]
  };

  const agentsList = [
    { id: 'leo', name: 'Leo', role: 'The Orchestrator', desc: 'Delegates tasks, plans architecture, and manages the team.', defaultModel: 'gemini-3.1-pro-high' },
    { id: 'alex', name: 'Alex', role: 'The Developer', desc: 'Writes code, builds features, and fixes bugs.', defaultModel: 'claude-opus-4-6-thinking' },
    { id: 'mia', name: 'Mia', role: 'The Designer', desc: 'Creates UI/UX layouts and visual assets.', defaultModel: 'claude-sonnet-4-6' },
    { id: 'sam', name: 'Sam', role: 'The Strategist', desc: 'Conducts research and analyzes data.', defaultModel: 'gpt-oss-120b-medium' },
    { id: 'ava', name: 'Ava', role: 'Comms Leader', desc: 'Manages internal and external communications.', defaultModel: 'gemini-3.8-flash-high' },
    { id: 'kai', name: 'Kai', role: 'Support', desc: 'Handles customer support and inquiries.', defaultModel: 'gemini-3.8-flash' },
    { id: 'nora', name: 'Nora', role: 'Social Media', desc: 'Manages social channels and content distribution.', defaultModel: 'gemini-3.8-flash' },
    { id: 'triage', name: 'WhatsApp Triage', role: 'Fast Router', desc: 'Instantly replies to incoming WhatsApp messages.', defaultModel: 'gemini-3.8-flash-high' }
  ];

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(data => {
      if (data.agentsConfig) setAgentsConfig(data.agentsConfig);
      
      const providers = new Set<string>();
      if (data.apiKeys) {
         data.apiKeys.forEach((k:any) => providers.add(k.provider || 'gemini'));
      }
      
      const pList = [{ id: 'gemini', name: 'Antigravity OAuth (Gemini)' }];
      if (providers.has('gemini')) pList.push({ id: 'gemini_studio', name: 'Google AI Studio (Gemini)' });
      if (providers.has('anthropic')) pList.push({ id: 'anthropic', name: 'Anthropic Claude' });
      if (providers.has('openai')) pList.push({ id: 'openai', name: 'OpenAI' });
      
      setAvailableProviders(pList);
    });
  }, []);

  const handleUpdate = (id: string, field: 'provider' | 'model', value: string) => {
    setAgentsConfig(prev => {
      const current = prev[id] || { provider: 'gemini', model: '' };
      const nextProvider = field === 'provider' ? value : current.provider;
      const nextModel = field === 'provider' ? providerModels[value]?.[0]?.id : value;
      
      return {
        ...prev,
        [id]: {
          provider: nextProvider,
          model: nextModel
        }
      };
    });
  };

  const handleSave = async () => {
    setStatusMsg('Saving...');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentsConfig })
      });
      if (res.ok) {
        setStatusMsg('Successfully saved engine configurations.');
        setTimeout(() => setStatusMsg(''), 3000);
      } else {
        setStatusMsg('Error saving configurations.');
      }
    } catch {
      setStatusMsg('Network error while saving.');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8 text-[#e0d8c4]">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2 tracking-tight">Agent Engine Allocator</h1>
        <p className="text-[#8a7c60] text-sm">Assign specific AI providers and models to individual agents in your organization.</p>
      </header>

      <div className="space-y-10">
        {[
          { title: 'Engineering Team', agents: ['leo', 'alex', 'mia', 'sam'] },
          { title: 'Comms Team', agents: ['ava', 'kai', 'nora'] },
          { title: 'Global Systems', agents: ['triage'] }
        ].map(group => (
          <div key={group.title} className="space-y-4">
            <h2 className="text-xl font-bold text-[#c4b894] border-b border-[#2a2620] pb-2 px-1 tracking-tight">{group.title}</h2>
            <div className="space-y-4">
              {group.agents.map(agentId => {
                const agent = agentsList.find(a => a.id === agentId);
                if (!agent) return null;
                const conf = agentsConfig[agent.id] || { provider: 'gemini', model: agent.defaultModel };
                
                let baseModel = conf.model || agent.defaultModel;
                let effort = '';
                let effortOptions: string[] = [];

                if (conf.provider === 'gemini') {
                  if (baseModel.includes('flash')) {
                    effortOptions = ['low', 'medium', 'high'];
                    if (baseModel.endsWith('-high')) { effort = 'high'; baseModel = baseModel.slice(0, -5); }
                    else if (baseModel.endsWith('-medium')) { effort = 'medium'; baseModel = baseModel.slice(0, -7); }
                    else if (baseModel.endsWith('-low')) { effort = 'low'; baseModel = baseModel.slice(0, -4); }
                    else { effort = 'high'; } // Default fallback
                  } else if (baseModel.includes('gemini-3.1-pro')) {
                    effortOptions = ['low', 'high'];
                    if (baseModel.endsWith('-high')) { effort = 'high'; baseModel = baseModel.slice(0, -5); }
                    else if (baseModel.endsWith('-low')) { effort = 'low'; baseModel = baseModel.slice(0, -4); }
                    else { effort = 'high'; }
                  }
                }

                const handleModelSelect = (newBase: string) => {
                   let finalModel = newBase;
                   if (conf.provider === 'gemini') {
                     if (newBase.includes('flash')) finalModel = newBase + '-high';
                     else if (newBase.includes('gemini-3.1-pro')) finalModel = newBase + '-high';
                   }
                   handleUpdate(agent.id, 'model', finalModel);
                };

                const handleEffortSelect = (newEffort: string) => {
                   handleUpdate(agent.id, 'model', baseModel + '-' + newEffort);
                };

                return (
                  <div key={agent.id} className="bg-[#121110] border border-[#2a2620] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors hover:border-[#3d3730]">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className="text-lg font-bold text-[#e8b040]">{agent.name}</h3>
                        <span className="text-[10px] uppercase tracking-widest font-bold text-[#8a7c60] bg-[#1c1815] px-2 py-0.5 rounded border border-[#2a2620]">{agent.role}</span>
                      </div>
                      <p className="text-sm text-[#8a7c60]">{agent.desc}</p>
                    </div>

                    <div className="flex items-center space-x-4 w-full md:w-auto">
                      <div className="flex flex-col space-y-1">
                        <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Provider</label>
                        <select 
                          value={conf.provider} 
                          onChange={e => handleUpdate(agent.id, 'provider', e.target.value)}
                          className="w-48 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] custom-scrollbar"
                        >
                          {availableProviders.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="flex flex-col space-y-1 flex-1 md:w-48">
                        <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Model</label>
                        <select 
                          value={baseModel} 
                          onChange={e => handleModelSelect(e.target.value)}
                          className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] custom-scrollbar"
                        >
                          {(providerModels[conf.provider] || []).map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                          {!(providerModels[conf.provider] || []).find(m => m.id === baseModel) && (
                             <option value={baseModel}>{baseModel}</option>
                          )}
                        </select>
                      </div>

                      <div className={`flex flex-col space-y-1 w-24 ${effortOptions.length === 0 ? 'invisible' : ''}`}>
                        <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Effort</label>
                        <select 
                          value={effort} 
                          onChange={e => handleEffortSelect(e.target.value)}
                          className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] capitalize"
                        >
                          {effortOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between pt-6 border-t border-[#2a2620]">
        <p className={`text-sm ${statusMsg.includes('Success') ? 'text-[#8aac5a]' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
        <button 
          onClick={handleSave}
          className="bg-[#e8b040] hover:brightness-110 text-[#0c0a08] px-8 py-2 rounded-md text-sm font-bold transition-colors shadow-lg"
        >
          Save Allocations
        </button>
      </div>
    </div>
  );
};

const SettingsView = ({ activeTab }: { activeTab: 'password' | 'apikeys' }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [statusMsg, setStatusMsg] = useState('');
    const [apiKeys, setApiKeys] = useState<any[]>([]);
    const [newApiKey, setNewApiKey] = useState('');
    const [newApiLabel, setNewApiLabel] = useState('');
    const [newApiProvider, setNewApiProvider] = useState('anthropic');
    const [testingId, setTestingId] = useState<string | null>(null);
    const [keyStatus, setKeyStatus] = useState<Record<string, 'valid' | 'invalid'>>({});
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [editKey, setEditKey] = useState('');
    const saveConnectionsToBackend = async (keys: any) => {
      try {
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKeys: keys })
        });
      } catch (err) {
        console.error('Failed to save connections');
      }
    };


    useEffect(() => {
      fetch('/api/settings').then(res => res.json()).then(data => {
        if (data.apiKeys) setApiKeys(data.apiKeys);
      });
    }, []);

    const addApiKey = () => {
      if (!newApiKey) return;
      const providerKeys = apiKeys.filter(k => (k.provider || 'gemini') === newApiProvider);
      const keyObj = {
        id: Date.now().toString(),
        label: newApiLabel || `${newApiProvider} Key ${providerKeys.length + 1}`,
        key: newApiKey,
        provider: newApiProvider,
        isActive: providerKeys.length === 0
      };
      setApiKeys([...apiKeys, keyObj]);
      setNewApiKey('');
      setNewApiLabel('');
    };

        const testKey = async (id: string) => {
      setTestingId(id);
      try {
        const keyObj = apiKeys.find(k => k.id === id);
        const res = await fetch('/api/test-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            id, 
            provider: keyObj?.provider || 'gemini',
            key: keyObj?.isMasked ? undefined : keyObj?.key 
          })
        });
        const data = await res.json();
        setKeyStatus(prev => ({ ...prev, [id]: data.valid ? 'valid' : 'invalid' }));
      } catch {
        setKeyStatus(prev => ({ ...prev, [id]: 'invalid' }));
      }
      setTestingId(null);
    };

        const startEditing = (k: any) => {
      setEditingId(k.id);
      setEditLabel(k.label);
      setEditKey('');
    };

    const saveEdit = () => {
      setApiKeys(apiKeys.map(k => {
        if (k.id === editingId) {
          return { ...k, label: editLabel, key: editKey || k.key, isMasked: editKey ? false : k.isMasked };
        }
        return k;
      }));
      setEditingId(null);
    };

    const removeApiKey = (id: string) => {
      setApiKeys(apiKeys.filter(k => k.id !== id));
    };

    const setActiveApiKey = (id: string, provider: string) => {
      setApiKeys(apiKeys.map(k => {
        if ((k.provider || 'gemini') === provider) {
          return { ...k, isActive: k.id === id };
        }
        return k;
      }));
    };

    const handleSave = async () => {
      if (newPassword && newPassword !== confirmPassword) {
        setStatusMsg('New passwords do not match.');
        return;
      }

      try {
        const payload: any = { apiKeys };
        if (newPassword) {
          if (!currentPassword) {
            setStatusMsg('Current password is required to change password.');
            return;
          }
          payload.currentPassword = currentPassword;
          payload.newPassword = newPassword;
        }

        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        
        if (data.success) {
          setStatusMsg('Settings updated successfully!');
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        } else {
          setStatusMsg(data.error || 'Failed to save changes.');
        }
      } catch (err) {
        setStatusMsg('Network error.');
      }
    };

    return (
      <div className="w-full max-w-3xl mx-auto py-8 px-6 text-[#e0d8c4] animate-fade-in-up font-sans">
        <h1 className="text-[#e0d8c4] text-3xl font-bold mb-2 tracking-tight">{activeTab === 'password' ? 'Security Settings' : 'Credentials'}</h1>
        <p className="text-[#8a7c60] text-sm mb-12">Manage your master password and system security preferences.</p>

        <div className="space-y-8">
          
          {activeTab === 'password' && (
            <div>
              <h3 className="text-[11px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Password</h3>
              
              <div className="bg-[#121110] border border-[#2a2620] rounded-xl p-6">
                <div className="space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#2a2620] pb-5">
                    <div className="mb-3 md:mb-0">
                      <label className="block text-sm font-semibold text-[#e0d8c4] mb-1">Current Password</label>
                      <p className="text-xs text-[#8a7c60]">Required to authorize changes to your security settings.</p>
                    </div>
                    <input 
                      type="password" 
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full md:w-64 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#2a2620] pb-5">
                    <div className="mb-3 md:mb-0">
                      <label className="block text-sm font-semibold text-[#e0d8c4] mb-1">New Password</label>
                      <p className="text-xs text-[#8a7c60]">Choose a strong, unique password.</p>
                    </div>
                    <input 
                      type="password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full md:w-64 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div className="mb-3 md:mb-0">
                      <label className="block text-sm font-semibold text-[#e0d8c4] mb-1">Confirm Password</label>
                      <p className="text-xs text-[#8a7c60]">Verify your new password.</p>
                    </div>
                    <input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full md:w-64 bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-white focus:outline-none focus:border-[#ff5f56] transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'apikeys' && (
            <ConnectionsManager apiKeys={apiKeys} setApiKeys={setApiKeys} saveToBackend={saveConnectionsToBackend} />
          )}

          {activeTab === 'password' && (<div className="flex items-center justify-between pt-4">
            <p className={`text-sm ${statusMsg.includes('success') ? 'text-green-500' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
            <button 
              onClick={handleSave}
              className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer border border-[#3d3730]"
            >
              Save Password
            </button>
          </div>)}

        </div>
      </div>
    );
  };

  const MissionControl: NextPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // Office View State (Lifted for persistence)
  const [sessions, setSessions] = useState<Record<string, Array<{ sender: string; text: string; time: string; recipient?: string }>>>({
    'default-session': [{ sender: 'System', text: 'Welcome to the Agentic Office. Submit your tasks here to have the team execute them.', time: '11:30 AM' }]
  });
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<AppNotification[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  const [liveActivities, setLiveActivities] = useState<LiveActivity[]>([]);
  const [isActivityPanelOpen, setIsActivityPanelOpen] = useState(true);

  
    useEffect(() => {
    const handleResize = () => {
      const isLarge = window.innerWidth >= 1200;
      setSidebarOpen(isLarge);
      setIsActivityPanelOpen(isLarge);
    };
    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const addLiveActivity = (agentName: string, text: string, type: LiveActivity['type']) => {
    const newActivity: LiveActivity = {
      id: Date.now().toString() + Math.random().toString(),
      agentName,
      text,
      timestamp: Date.now(),
      type
    };
    setLiveActivities(prev => [newActivity, ...prev].slice(0, 50)); // keep last 50
  };

  const addNotification = (title: string, message: string, type: AppNotification['type'] = 'info') => {
    const newNotif: AppNotification = {
      id: Date.now().toString() + Math.random().toString(),
      title,
      message,
      type,
      read: false,
      timestamp: Date.now()
    };
    setNotifications(prev => [newNotif, ...prev]);
    setToasts(prev => [newNotif, ...prev]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newNotif.id));
    }, 4000);
  };

  const [officeInputText, setOfficeInputText] = useState('');
  const [officeAgents, setOfficeAgents] = useState<Agent[]>(getInitialAgents().map((a: any) => ({ ...a, avatar: <AgentAvatar type="alex" /> })));
  const [directTarget, setDirectTarget] = useState<string>('Leo');
  const [leoSessionId, setLeoSessionId] = useState<string>('default-leo-session');
  const [avaSessionId, setAvaSessionId] = useState<string>('default-ava-session');
  
  const sessionId = directTarget === 'Leo' ? leoSessionId : avaSessionId;
  const setSessionId = (newId: string | ((prev: string) => string)) => {
    if (directTarget === 'Leo') setLeoSessionId(newId as string);
    else setAvaSessionId(newId as string);
  };
  
  const [agentProfiles, setAgentProfiles] = useState<Record<string, TeamMember>>(teamConfig);
  


  const [currentView, setCurrentView] = useState<'tasks' | 'office' | 'team' | 'extensions'>('tasks');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<Task['status']>('backlog');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [settingsTab, setSettingsTab] = useState<'password' | 'apikeys'>('password');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showNotifPanel) setShowNotifPanel(false);
        if (selectedTask) setSelectedTask(null);
        if (isModalOpen) setIsModalOpen(false);
        if (isTeamModalOpen) setIsTeamModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showNotifPanel, selectedTask, isModalOpen]);

  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<Task['status']>('backlog');
  const [formTag, setFormTag] = useState('Mission Control');
  const [formAssignee, setFormAssignee] = useState('A');
  const [formDeadline, setFormDeadline] = useState('');

  // Update current time every second for live recalculation
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Poll backend for background activities (e.g. WhatsApp webhook triage)
  const lastActivityIds = useRef(new Set<string>());
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch('/api/activities');
        if (res.ok) {
          const acts = await res.json();
          acts.forEach((a: any) => {
            if (!lastActivityIds.current.has(a.id)) {
              lastActivityIds.current.add(a.id);
              if (Date.now() - new Date(a.time).getTime() < 10000) {
                 addLiveActivity(a.agentName, a.text, a.type);
                 
                 // --- SPRITE VISUAL STATE MACHINE LOGIC ---
                 if (a.agentName === 'Ava') {
                   if (a.text.includes('Analyzing')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' ? { ...ag, status: 'working' } : ag));
                   } else if (a.text.includes('Spam') || a.text.includes('Unrelated')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' ? { ...ag, status: 'wandering' } : ag));
                   } else if (a.type === 'delegated') {
                     setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' ? { ...ag, status: 'wandering' } : ag));
                   }
                 } else {
                   // Delegated agents (Kai / Nora)
                   if (a.text.includes('Drafting')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === a.agentName.toLowerCase() ? { ...ag, status: 'working' } : ag));
                   } else if (a.type === 'status_change' && a.text.includes('Successfully sent')) {
                     setOfficeAgents(prev => prev.map(ag => ag.id === a.agentName.toLowerCase() ? { ...ag, status: 'idle' } : ag));
                   }
                 }
              }
            }
          });
        }
      } catch (e) {}
    };
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, []);

  // Poll WhatsApp Bridge status to make Ava wander when connected
  useEffect(() => {
    let lastWaStatus = 'disconnected';
    const pollWa = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/wa/status');
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'connected' && lastWaStatus !== 'connected') {
             setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' && ag.status === 'idle' ? { ...ag, status: 'wandering' } : ag));
          } else if (data.status !== 'connected' && lastWaStatus === 'connected') {
             setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' && ag.status === 'wandering' ? { ...ag, status: 'idle' } : ag));
          }
          lastWaStatus = data.status;
        }
      } catch (e) {
          if (lastWaStatus === 'connected') {
             setOfficeAgents(prev => prev.map(ag => ag.id === 'ava' && ag.status === 'wandering' ? { ...ag, status: 'idle' } : ag));
          }
          lastWaStatus = 'disconnected';
      }
    };
    const interval = setInterval(pollWa, 3000);
    pollWa();
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migrated = parsed.map((t: Task) => {
          if (t.assignee && t.assignee.length === 1) {
            const mapping: Record<string, string> = { 'L': 'LE', 'A': 'AL', 'M': 'MI', 'S': 'SA', 'H': 'HE', 'C': 'CO' };
            t.assignee = mapping[t.assignee.toUpperCase()] || t.assignee;
          }
          return t;
        });
        setTasks(migrated);
      } catch (e) {
        console.error(e);
      }
    } else {
      // Seed with some initial nice tasks
      const now = Date.now();
      const in2Days = now + 2 * 24 * 60 * 60 * 1000;
      const in5Days = now + 5 * 24 * 60 * 60 * 1000;
      const in10Days = now + 10 * 24 * 60 * 60 * 1000;

      setTasks([
        { id: '1', title: 'Refine Kanban layout & spacing', description: 'Fix spacing, typography, and card contrast.', status: 'in-progress', tag: 'Mission Control', assignee: 'AL', createdAt: now, deadline: in2Days },
        { id: '2', title: 'Integrate 9Router fallback', description: 'Setup OpenAI-compatible endpoint as fallback for Gemini.', status: 'backlog', tag: 'Clawdbot', assignee: 'HE', createdAt: now, deadline: in5Days },
        { id: '3', title: 'Live activity panel stream', description: 'Connect real agent event streams to the sidebar.', status: 'recurring', tag: 'Council', assignee: 'CO', createdAt: now, deadline: in10Days }
      ]);
    }

    const savedSessions = localStorage.getItem('mission-control-sessions-v3');
    if (savedSessions) {
      try {
        setSessions(JSON.parse(savedSessions));
      } catch(e) {}
    }

    const savedActivities = localStorage.getItem('mission-control-activities-v3');
    if (savedActivities) {
      try {
        setLiveActivities(JSON.parse(savedActivities));
      } catch(e) {}
    }

    const savedProfiles = localStorage.getItem('mission-control-team-v3');
    if (savedProfiles) {
      try {
        setAgentProfiles(JSON.parse(savedProfiles));
      } catch(e) {}
    }
  }, []);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (Object.keys(sessions).length > 0) {
      localStorage.setItem('mission-control-sessions-v3', JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    if (liveActivities.length > 0) {
      localStorage.setItem('mission-control-activities-v3', JSON.stringify(liveActivities));
    }
  }, [liveActivities]);

  useEffect(() => {
    if (Object.keys(agentProfiles).length > 0) {
      localStorage.setItem('mission-control-team-v3', JSON.stringify(agentProfiles));
    }
  }, [agentProfiles]);

  const openNewTaskModal = (status: Task['status'] = 'backlog') => {
    setModalDefaultStatus(status);
    setFormStatus(status);
    setFormTitle('');
    setFormDescription('');
    setFormTag('Mission Control');
    setFormAssignee('AL');
    const d = new Date();
    d.setDate(d.getDate() + 7);
    setFormDeadline(d.toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const createdAt = Date.now();
    let deadline: number | undefined;
    if (formDeadline) {
      deadline = new Date(formDeadline).getTime();
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title: formTitle.trim(),
      description: formDescription.trim(),
      status: formStatus,
      tag: formTag.trim(),
      assignee: formAssignee.trim(),
      createdAt,
      deadline
    };

    setTasks([...tasks, newTask]);
    setIsModalOpen(false);
  };

  const onDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('taskId', id);
  };

  const onDrop = (e: React.DragEvent, status: Task['status']) => {
    const taskId = e.dataTransfer.getData('taskId');
    moveTask(taskId, status);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const moveTask = (id: string, newStatus: Task['status']) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));
    // Update selected task if it's the one being moved
    if (selectedTask?.id === id) {
      setSelectedTask(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const openTaskDetail = (task: Task) => {
    setSelectedTask(task);
  };

  // Calculate time remaining percentage
  const getTimeRemainingPercent = (task: Task): number | null => {
    if (!task.deadline || !task.createdAt) return null;
    const totalDuration = task.deadline - task.createdAt;
    const timeRemaining = task.deadline - currentTime;
    const percent = (timeRemaining / totalDuration) * 100;
    return Math.max(0, percent); // Clamp to 0 if overdue
  };

  // Determine dot color based on percentage
  const getDeadlineDotColor = (task: Task): string => {
    const percent = getTimeRemainingPercent(task);
    if (percent === null) return 'bg-zinc-500'; // No deadline
    if (percent >= 75) return 'bg-[#8aac5a]'; // >= 75%
    if (percent > 25) return 'bg-[#e8b040]'; // > 25% and < 75%
    return 'bg-[#c85a4a]'; // <= 25% or overdue
  };

  // Stats calculations
  const getThisWeekCount = (): number => {
    const now = new Date(currentTime);
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    return tasks.filter(t => {
      if (!t.createdAt) return false;
      return t.createdAt >= monday.getTime() && t.createdAt <= sunday.getTime();
    }).length;
  };

  const thisWeekCount = getThisWeekCount();
  const inProgressCount = tasks.filter(t => t.status === 'in-progress').length;
  const notDoneCount = tasks.filter(t => t.status !== 'done').length;
  const doneCount = tasks.filter(t => t.status === 'done').length;
  const completionPercent = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="flex min-h-screen bg-[#0c0a08] text-[#e0d8c4]" style={{ fontFamily: 'monospace' }}>
      <Head><title>Mission Control</title></Head>
      <Sidebar 
        isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} 
        currentView={currentView} setCurrentView={setCurrentView} 
        notifications={notifications} setNotifications={setNotifications}
        showNotifPanel={showNotifPanel} setShowNotifPanel={setShowNotifPanel}
        onSettingsClick={() => setCurrentView('settings')}
        settingsTab={settingsTab} setSettingsTab={setSettingsTab}
      />
      <main className="flex-1 overflow-hidden flex flex-col relative bg-[#0c0a08]">
        <div key={currentView} className="animate-fade-in-up flex-1 flex flex-col p-8 overflow-hidden h-full">
          {currentView === 'settings' ? (<SettingsView activeTab={settingsTab} />) : currentView === 'tasks' ? (
            <>
            <header className="mb-8">
              <div className="flex items-baseline space-x-8 mb-6">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-[#8aac5a]">{thisWeekCount}</span>
                  <span className="text-[#c4b894] text-sm">This week</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-[#6498b8]">{inProgressCount}</span>
                  <span className="text-[#c4b894] text-sm">In progress</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-[#e0d8c4]">{notDoneCount}</span>
                  <span className="text-[#c4b894] text-sm">Total</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-[#a07cc0]">{completionPercent}%</span>
                  <span className="text-[#c4b894] text-sm">Completion</span>
                </div>
              </div>
              <div className="flex space-x-4 items-center">
                <button onClick={() => openNewTaskModal('backlog')} className="bg-[#e8b040] hover:brightness-110 text-[#0c0a08] px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">+ New task</button>
                <div className="flex items-center space-x-4 text-sm text-[#c4b894] pl-2">
                  <span className="hover:text-[#e0d8c4] cursor-pointer transition-colors">Alex</span>
                  <span className="hover:text-[#e0d8c4] cursor-pointer transition-colors">Henry</span>
                </div>
                <div className="relative">
                  <button onClick={() => setShowNotifPanel(!showNotifPanel)} className="relative p-2 text-[#c4b894] hover:text-[#e0d8c4] transition-colors rounded-full hover:bg-[#2c2618]">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    {notifications.filter(n => !n.read).length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#121214]"></span>
                    )}
                  </button>
                </div>
                <select className="bg-[#181410] border border-[#2c2618] text-[#e0d8c4] text-sm rounded-lg px-3 py-2 outline-none focus:border-white/20">
                  <option>All projects</option>
                </select>
                <button 
                  className="min-[1200px]:hidden bg-[#181410] border border-[#2c2618] hover:bg-[#2c2618] text-[#c4b894] px-4 py-2 rounded-lg text-sm transition-colors flex items-center space-x-2"
                  onClick={() => setIsActivityPanelOpen(!isActivityPanelOpen)}
                >
                  <span>Activity</span>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </button>
              </div>
            </header>

            {/* Kanban Board Container */}
            <div className="flex-1 overflow-x-auto relative">
                <div className="flex h-full pb-8 gap-8 transition-all duration-300" style={{ width: 'max-content', paddingRight: isActivityPanelOpen ? '320px' : '32px' }}>
                  <Column title="Recurring" status="recurring" tasks={tasks} setTasks={setTasks} moveTask={moveTask} color="bg-[#6a5c40]" onAdd={() => openNewTaskModal('recurring')} getDeadlineDotColor={getDeadlineDotColor} getTimeRemainingPercent={getTimeRemainingPercent} onDragStart={onDragStart} onDrop={onDrop} onDragOver={onDragOver} openTaskDetail={openTaskDetail} />
                  <Column title="Backlog" status="backlog" tasks={tasks} setTasks={setTasks} moveTask={moveTask} color="bg-[#6a5c40]" onAdd={() => openNewTaskModal('backlog')} getDeadlineDotColor={getDeadlineDotColor} getTimeRemainingPercent={getTimeRemainingPercent} onDragStart={onDragStart} onDrop={onDrop} onDragOver={onDragOver} openTaskDetail={openTaskDetail} />
                  <Column title="In Progress" status="in-progress" tasks={tasks} setTasks={setTasks} moveTask={moveTask} color="bg-[#6498b8]" onAdd={() => openNewTaskModal('in-progress')} getDeadlineDotColor={getDeadlineDotColor} getTimeRemainingPercent={getTimeRemainingPercent} onDragStart={onDragStart} onDrop={onDrop} onDragOver={onDragOver} openTaskDetail={openTaskDetail} />
                  <Column title="Review" status="review" tasks={tasks} setTasks={setTasks} moveTask={moveTask} color="bg-[#e8b040]" onAdd={() => openNewTaskModal('review')} getDeadlineDotColor={getDeadlineDotColor} getTimeRemainingPercent={getTimeRemainingPercent} onDragStart={onDragStart} onDrop={onDrop} onDragOver={onDragOver} openTaskDetail={openTaskDetail} />
                  <Column title="Done" status="done" tasks={tasks} setTasks={setTasks} moveTask={moveTask} color="bg-[#8aac5a]" onAdd={() => openNewTaskModal('done')} getDeadlineDotColor={getDeadlineDotColor} getTimeRemainingPercent={getTimeRemainingPercent} onDragStart={onDragStart} onDrop={onDrop} onDragOver={onDragOver} openTaskDetail={openTaskDetail} />
                </div>

                {/* Fixed Live Activity Panel */}
                <div className={`fixed top-0 right-0 w-80 h-screen bg-[#0c0a08] border-l border-[#2c2618] p-6 z-20 transition-transform duration-300 ${isActivityPanelOpen ? 'translate-x-0' : 'translate-x-full shadow-none'}`}>
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-[#c4b894] font-medium text-sm tracking-wide uppercase">Live Activity</div>
                    <button className="min-[1200px]:hidden text-[#c4b894] hover:text-[#e0d8c4] transition-colors" onClick={() => setIsActivityPanelOpen(false)}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  <ActivityFeedContent activities={liveActivities} />
                </div>
              </div>
            </>
          ) : currentView === 'team' ? (
            <TeamView 
              profiles={agentProfiles} 
              onEditRoleCard={(id) => { setSelectedAgentId(id); setIsTeamModalOpen(true); }} 
            />
          ) : currentView === 'extensions' ? (
            <ExtensionsView />
          ) : currentView === 'crm' ? (
            <CRMView />
          ) : currentView === 'memory' ? (
            <MemoryView />
          ) : currentView === 'agents' ? (
            <AgentsConfigView />
          ) : (
          <OfficeView 
            tasks={tasks} setTasks={setTasks} 
            addNotification={addNotification}
            addLiveActivity={addLiveActivity}
            agentProfiles={agentProfiles}
            messages={sessions[sessionId] || []} setMessages={(newMsgs: any) => {
              if (typeof newMsgs === 'function') {
                setSessions(prev => ({ ...prev, [sessionId]: newMsgs(prev[sessionId] || []) }));
              } else {
                setSessions(prev => ({ ...prev, [sessionId]: newMsgs }));
              }
            }}
            inputText={officeInputText} setInputText={setOfficeInputText}
            agents={officeAgents} setAgents={setOfficeAgents}
            sessionId={sessionId} setSessionId={setSessionId} isChatExpanded={isChatExpanded} setIsChatExpanded={setIsChatExpanded}
            directTarget={directTarget} setDirectTarget={setDirectTarget}
            availableSessions={Object.keys(sessions)}
          />
        )}
        </div>
      
      </main>

      {/* Task Creation Modal */}
      <ModalWrapper isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="bg-[#1a1a1e] border border-[#2c2618] rounded-xl w-full max-w-md p-6 shadow-2xl">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-lg font-bold text-[#e0d8c4]">Create New Task</h3>
            <button type="button" onClick={() => setIsModalOpen(false)} className="text-[#c4b894] hover:text-[#e0d8c4] text-sm">✕</button>
          </div>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#c4b894] mb-1">Title</label>
              <input 
                type="text" 
                value={formTitle} 
                onChange={e => setFormTitle(e.target.value)} 
                placeholder="Short task name..." 
                className="w-full bg-[#181410] border border-[#2c2618] rounded-lg px-3 py-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#c4b894] mb-1">Description</label>
              <textarea 
                value={formDescription} 
                onChange={e => setFormDescription(e.target.value)} 
                placeholder="Detailed task description..." 
                rows={3}
                className="w-full bg-[#181410] border border-[#2c2618] rounded-lg px-3 py-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#c4b894] mb-1">Column / Status</label>
                <select 
                  value={formStatus} 
                  onChange={e => setFormStatus(e.target.value as Task['status'])}
                  className="w-full bg-[#181410] border border-[#2c2618] rounded-lg px-3 py-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-indigo-500"
                >
                  <option value="recurring">Recurring</option>
                  <option value="backlog">Backlog</option>
                  <option value="in-progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#c4b894] mb-1">Tag / Source</label>
                <input 
                  type="text" 
                  value={formTag} 
                  onChange={e => setFormTag(e.target.value)} 
                  placeholder="e.g. YouTube, Council" 
                  className="w-full bg-[#181410] border border-[#2c2618] rounded-lg px-3 py-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#c4b894] mb-1">Assignee Initials</label>
              <input 
                type="text" 
                maxLength={3}
                value={formAssignee} 
                onChange={e => setFormAssignee(e.target.value)} 
                placeholder="e.g. A, H, C" 
                className="w-full bg-[#181410] border border-[#2c2618] rounded-lg px-3 py-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-indigo-500 uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#c4b894] mb-1">Deadline (Date & Time)</label>
              <input 
                type="datetime-local" 
                value={formDeadline} 
                onChange={e => setFormDeadline(e.target.value)} 
                className="w-full bg-[#181410] border border-[#2c2618] rounded-lg px-3 py-2 text-sm text-[#e0d8c4] focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-[#2c2618]">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm text-[#c4b894] hover:text-[#e0d8c4] bg-[#181410] hover:bg-[#181410] transition-colors">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-[#e0d8c4] transition-colors">Create Task</button>
            </div>
          </form>
        </div>
      </ModalWrapper>

      {/* Task Detail Modal */}
      <ModalWrapper isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} zIndex={60}>
        {selectedTask ? (
          <TaskDetailModal 
            task={selectedTask} 
            onClose={() => setSelectedTask(null)} 
            moveTask={moveTask} 
            deleteTask={() => { setTasks(tasks.filter(t => t.id !== selectedTask.id)); setSelectedTask(null); }}
            getDeadlineDotColor={getDeadlineDotColor}
            addComment={(text: string) => {
              const newComment = { author: 'You', text, timestamp: Date.now() };
              setTasks(tasks.map(t => t.id === selectedTask.id ? { ...t, comments: [...(t.comments || []), newComment] } : t));
              setSelectedTask((prev: any) => ({ ...prev, comments: [...(prev?.comments || []), newComment] }));
            }}
          />
        ) : null}
      </ModalWrapper>

      {/* Team Member Role Card Modal */}
      <ModalWrapper isOpen={isTeamModalOpen && !!selectedAgentId} onClose={() => setIsTeamModalOpen(false)} zIndex={70}>
        {selectedAgentId && agentProfiles[selectedAgentId] ? (
          <TeamMemberModal 
            member={agentProfiles[selectedAgentId]} 
            onClose={() => setIsTeamModalOpen(false)}
            onSave={(updated) => {
              setAgentProfiles(prev => ({ ...prev, [updated.id]: updated }));
              setIsTeamModalOpen(false);
            }}
          />
        ) : null}
      </ModalWrapper>

      <ModalWrapper isOpen={showNotifPanel} onClose={() => setShowNotifPanel(false)} zIndex={110}>
        <div className="bg-[#120f0b] border border-[#2c2618] rounded-xl w-full max-w-lg shadow-2xl flex flex-col max-h-[80vh]">
          <div className="px-6 py-4 border-b border-[#2c2618] flex justify-between items-center bg-[#0a0806] rounded-t-xl">
            <h3 className="text-sm font-bold text-[#e0d8c4] uppercase tracking-wider">Notification Center</h3>
            <div className="flex items-center space-x-4">
              <button onClick={() => setNotifications((prev: any) => prev.map((n: any) => ({...n, read: true})))} className="text-xs text-[#8c8266] hover:text-[#e0d8c4] transition-colors">Mark all as read</button>
              <button onClick={() => setShowNotifPanel(false)} className="text-[#8c8266] hover:text-[#e0d8c4] transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
          <div className="overflow-y-auto custom-scrollbar flex flex-col p-2">
            {notifications.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#8c8266]">No notifications yet.</div>
            ) : (
              notifications.map((n: any) => (
                <div key={n.id} className={`p-4 m-2 rounded-lg border border-[#2c2618] flex items-start space-x-4 transition-colors ${!n.read ? 'bg-[#1a1610]' : 'bg-[#120f0b] hover:bg-[#16120d]'}`}>
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${!n.read ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-transparent'}`}></div>
                  <div>
                    <p className="text-sm font-bold text-[#e0d8c4] mb-1">{n.title}</p>
                    <p className="text-xs text-[#c4b894] leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-[#6a5c40] mt-3 font-mono">{new Date(n.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </ModalWrapper>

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
};

const Column = ({ title, status, tasks, setTasks, moveTask, color, onAdd, getDeadlineDotColor, getTimeRemainingPercent, onDragStart, onDrop, onDragOver, openTaskDetail }: any) => {
  const colTasks = tasks.filter((t: Task) => t.status === status);
  return (
    <div 
      className="w-72 flex-shrink-0 flex flex-col min-h-[500px]"
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, status)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2.5 text-[#c4b894] text-base font-medium">
          <div className={`w-3.5 h-3.5 rounded-full ${color}`}></div>
          <span>{title} <span className="text-zinc-600 text-sm ml-1">{colTasks.length}</span></span>
        </div>
        <button onClick={onAdd} className="text-[#c4b894] hover:text-[#e0d8c4] text-lg font-bold px-1.5 py-0.5 rounded hover:bg-[#181410] transition-colors">+</button>
      </div>
      <div className="space-y-6 flex-1">
        {colTasks.map((t: Task) => (
          <div 
            key={t.id} 
            draggable 
            onDragStart={(e) => onDragStart(e, t.id)}
            onClick={() => openTaskDetail(t)}
            className="bg-[#0f0d09] p-4 flex flex-col rounded shadow-md border border-[#2c2618] cursor-grab active:cursor-grabbing hover:border-[#6a5c40] transition-colors group relative"
          >
            {/* Top row: ID and close button */}
            <div className="flex justify-between items-start mb-2">
              <span className="font-mono text-[10px] text-[#6a5c40]">MC-{t.id.slice(-4)}</span>
              <button 
                onClick={(e) => { e.stopPropagation(); setTasks(tasks.filter((task: Task) => task.id !== t.id)); }} 
                className="text-[#6a5c40] hover:text-[#e8b040]"
                title="Delete task"
              >
                ×
              </button>
            </div>

            {/* Title */}
            <div className="flex items-start gap-2 mb-2">
              <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${getDeadlineDotColor(t)}`}></div>
              <h4 className="text-sm font-bold text-[#e0d8c4] leading-snug line-clamp-2">
                {t.title}
              </h4>
            </div>

            {/* Description */}
            {t.description && (
              <p className="text-xs font-mono text-[#8c8266] mb-4 line-clamp-3 leading-relaxed">
                {t.description}
              </p>
            )}

            {/* Dotted separator */}
            <div className="w-full border-t border-dashed border-[#2c2618] my-2"></div>

            {/* Bottom row: Assignee, Tag, Date */}
            <div className="flex justify-between items-center mt-1">
              <div className="flex items-center gap-2">
                {t.assignee && (
                  <div className="w-6 h-6 rounded-full border border-[#2c2618] flex items-center justify-center text-[10px] font-bold text-[#e0d8c4] bg-[#1a1610]">
                    {t.assignee}
                  </div>
                )}
                {t.tag && (
                  <span className="px-1.5 py-0.5 border border-[#6a5c40]/50 text-[#e8b040] text-[9px] font-bold uppercase tracking-wider rounded-sm">
                    {t.tag}
                  </span>
                )}
              </div>
              
              {/* Date */}
              <span className="font-mono text-[10px] text-[#6a5c40]">
                {new Date(t.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        ))}
        {colTasks.length === 0 && (
          <div className="h-32 border border-dashed border-[#2c2618]/80 rounded-xl flex items-center justify-center text-zinc-700 text-sm font-medium">
            Empty
          </div>
        )}
      </div>
    </div>
  );
};

const TaskDetailModal = ({ task, onClose, moveTask, deleteTask, getDeadlineDotColor, addComment }: { task: Task; onClose: () => void; moveTask: (id: string, s: Task['status']) => void; deleteTask: () => void; getDeadlineDotColor: (t: Task) => string; addComment: (text: string) => void; }) => {
  const [commentText, setCommentText] = useState('');
  return (
      <div className="bg-[#0f0d09] border border-[#2c2618] rounded-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-4 border-b border-[#2c2618] bg-[#120f0b]">
          <div className="flex items-center space-x-3">
            <select 
              value={task.status} 
              onChange={(e) => moveTask(task.id, e.target.value as Task['status'])}
              className="bg-[#1a1610] border border-[#2c2618] text-xs font-bold uppercase tracking-wider text-[#e0d8c4] rounded px-3 py-1.5 outline-none hover:border-[#6a5c40] transition-colors cursor-pointer"
            >
              <option value="recurring">Recurring</option>
              <option value="backlog">Backlog</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="flex items-center space-x-6">
            <button onClick={deleteTask} className="text-[#c85a4a] hover:text-[#e07a6a] text-sm font-medium transition-colors underline decoration-[#c85a4a]/50 underline-offset-4">
              Remove ticket
            </button>
            <button onClick={onClose} className="text-[#c4b894] hover:text-[#e0d8c4] transition-colors text-xl font-light">✕</button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
          
          {/* Main Left Column */}
          <div className="flex-[3] p-10 border-b md:border-b-0 md:border-r border-[#2c2618] bg-[#0a0806]">
            
            {/* Top row: dot, ID */}
            <div className="flex items-center space-x-3 mb-4">
               <div className={`w-5 h-5 rounded-full flex-shrink-0 ${getDeadlineDotColor(task)}`}></div>
               <span className="font-mono text-xs text-[#8c8266]">MC-{task.id.slice(-4)}</span>
            </div>
            
            {/* Title */}
            <h2 className="text-3xl font-bold text-[#e0d8c4] leading-tight mb-8 tracking-tight">{task.title}</h2>
            
            {/* Description */}
            <div className="text-[#c4b894] text-base leading-relaxed font-mono whitespace-pre-wrap mb-12">
               {task.description || "No description provided."}
            </div>

            {/* Footer-ish Info */}
            <div className="flex items-center space-x-4 font-mono text-sm text-[#8c8266]">
               <span>Assigned to <span className="text-[#e0d8c4] border-b border-dashed border-[#6a5c40] pb-0.5">{task.assignee || 'Unassigned'}</span></span>
               <span>•</span>
               <span>Due <span className="text-[#e0d8c4] border-b border-dashed border-[#6a5c40] pb-0.5">{task.deadline ? new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No date'}</span></span>
            </div>
          </div>

          {/* Activity Right Column */}
          <div className="flex-[2] bg-[#0f0d09] p-8 flex flex-col relative min-h-[400px]">
            
            {/* Activity Section */}
            <h3 className="text-[10px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Activity</h3>
            
            <div className="h-[92px] overflow-y-auto flex flex-col gap-4 custom-scrollbar pr-2">
              <div>
                <p className="text-[#c4b894] text-sm mb-1 font-mono">Ticket created from Office chat</p>
                <p className="text-[10px] text-[#6a5c40] font-mono">{new Date(task.createdAt || Date.now()).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
              </div>
              {task.activities && task.activities.map((act, idx) => (
                <div key={idx}>
                  <p className="text-[#c4b894] text-sm mb-1 font-mono">{act.text}</p>
                  <p className="text-[10px] text-[#6a5c40] font-mono">{new Date(act.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
                </div>
              ))}
            </div>

            <div className="w-full border-t border-dashed border-[#2c2618] my-6"></div>

            {/* Comments Section */}
            <h3 className="text-[10px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Comments</h3>
            
            {/* Comments List */}
            <div className="h-[104px] overflow-y-auto flex flex-col gap-5 custom-scrollbar pr-2 mb-6 pb-4">
               {(!task.comments || task.comments.length === 0) ? (
                 <div className="text-xs text-[#6a5c40] italic font-mono">No comments yet.</div>
               ) : (
                 task.comments.map((comment, idx) => (
                   <div key={idx} className="flex items-start space-x-3">
                     <div className="w-8 h-8 rounded-full border border-[#2c2618] flex items-center justify-center text-[10px] font-bold text-[#e0d8c4] bg-[#1a1610] flex-shrink-0 mt-0.5 uppercase">
                       {comment.author.substring(0, 2)}
                     </div>
                     <div>
                       <p className="text-sm font-mono"><span className="font-bold text-[#e0d8c4] mr-2">{comment.author}</span><span className="text-[#c4b894]">{comment.text}</span></p>
                       <p className="text-[10px] text-[#6a5c40] font-mono mt-1">{new Date(comment.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
                     </div>
                   </div>
                 ))
               )}
            </div>

            {/* Comment Input */}
            <div className="w-full border-t border-[#2c2618] pt-6 mt-auto">
               <textarea 
                  className="w-full bg-[#0a0806] border border-[#2c2618] rounded-sm p-4 text-sm text-[#e0d8c4] outline-none focus:border-[#6a5c40] transition-colors resize-none h-24 font-mono" 
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (commentText.trim()) {
                        addComment(commentText);
                        setCommentText('');
                      }
                    }
                  }}
               ></textarea>
               <div className="flex justify-end mt-3">
                 <button 
                   onClick={() => {
                     if (commentText.trim()) {
                       addComment(commentText);
                       setCommentText('');
                     }
                   }}
                   className="bg-[#1a1610] hover:bg-[#2c2618] text-[#e8b040] px-6 py-2 text-xs font-bold tracking-wider transition-colors border border-[#2c2618]"
                 >
                   POST
                 </button>
               </div>
            </div>

          </div>
        </div>
      </div>
  );
};

const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView, notifications = [], setNotifications, showNotifPanel, setShowNotifPanel, onSettingsClick, settingsTab, setSettingsTab }: any) => {
    if (currentView === 'settings') {
      return (
        <nav className={`flex ${isOpen ? 'w-64' : 'w-[72px]'} bg-[#0a0908] text-[#c4b894] py-4 border-r border-[#2c2618] h-screen sticky top-0 flex-col transition-all duration-300 overflow-hidden shrink-0`}>
          <div className="px-4 mb-8">
            <button onClick={() => setCurrentView('tasks')} className="flex items-center text-[#8a7c60] hover:text-[#e0d8c4] text-xs font-mono uppercase tracking-wider">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              {isOpen ? 'Back to app' : 'Back'}
            </button>
          </div>
          {isOpen && <h2 className="px-4 text-white text-xl font-bold mb-6 tracking-wide">Settings</h2>}
          
          <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar px-2">
            <div>
              <div className="text-[10px] text-[#6a5c40] font-bold px-2 py-1 uppercase tracking-wider mb-1">Security</div>
              <div onClick={() => setSettingsTab('password')} className={`flex items-center space-x-3 px-2 py-2 rounded-md cursor-pointer text-sm font-medium border ${settingsTab === 'password' ? 'bg-[#1c1815] text-[#e0d8c4] border-[#2a2620]' : 'border-transparent text-[#8a7c60] hover:text-[#e0d8c4] hover:bg-[#181410]'}`}>
                <svg className={`w-4 h-4 ${settingsTab === 'password' ? 'text-[#e8b040]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                {isOpen && <span>Password</span>}
              </div>
            </div>
            
            <div>
              <div className="text-[10px] text-[#6a5c40] font-bold px-2 py-1 uppercase tracking-wider mb-1">Credentials</div>
              <div onClick={() => setSettingsTab('apikeys')} className={`flex items-center space-x-3 px-2 py-2 rounded-md cursor-pointer text-sm font-medium border ${settingsTab === 'apikeys' ? 'bg-[#1c1815] text-[#e0d8c4] border-[#2a2620]' : 'border-transparent text-[#8a7c60] hover:text-[#e0d8c4] hover:bg-[#181410]'}`}>
                <svg className={`w-4 h-4 ${settingsTab === 'apikeys' ? 'text-[#8aac5a]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                {isOpen && <span>API Keys</span>}
              </div>
            </div>
          </div>
        </nav>
      );
    }

  const menuItems = [
    { name: 'Tasks', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
    { name: 'Agents', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { name: 'Content', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 10h6m-6 4h6m-6 4h6' },
    { name: 'Approvals', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { name: 'Council', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { name: 'Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { name: 'Projects', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' },
    { name: 'Memory', icon: 'M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01' },
    { name: 'Docs', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { name: 'People', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { name: 'Office', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { name: 'Team', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0' },
    { name: 'System', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
    { name: 'Extensions', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { name: 'CRM', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { name: 'Radar', icon: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093v1.278m0 2.222H11m5.4-10.8a9 9 0 10-10.8 10.8M12 21a9 9 0 100-18 9 9 0 000 18z' },
    { name: 'Factory', icon: 'M19 21V10l-2.5-2.5M10 21v-4a2 2 0 012-2h2a2 2 0 012 2v4M14 11h2.5M10 11h2.5M19 21H5a2 2 0 01-2-2V9a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2z' },
    { name: 'Pipeline', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4' },
    { name: 'Feedback', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
  ];

  return (
    <nav className={`flex ${isOpen ? 'w-64' : 'w-[72px]'} bg-[#100e0a] text-[#c4b894] py-4 border-r border-[#2c2618] h-screen sticky top-0 flex-col transition-all duration-300 overflow-hidden shrink-0`}>
      <div className={`flex items-center ${isOpen ? 'justify-between px-4' : 'justify-center'} mb-8 h-6`}>
        {isOpen && <div className="font-bold text-[#e0d8c4] whitespace-nowrap">Mission Control</div>}
        <button onClick={() => setIsOpen(!isOpen)} className="text-[#c4b894] hover:text-[#e0d8c4] flex-shrink-0" title="Toggle Sidebar">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
        {menuItems.map(item => {
          const viewName = item.name.toLowerCase();
          const isActive = currentView === viewName;
          
          return (
            <div 
              key={item.name} 
              onClick={() => {
                if (['tasks', 'office', 'team', 'extensions', 'crm', 'memory', 'agents', 'settings'].includes(viewName)) {
                  setCurrentView(viewName as any);
                } else {
                  setCurrentView('tasks');
                }
              }}
              className={`flex items-center ${isOpen ? 'space-x-3 px-4' : 'justify-center'} py-2 mx-2 hover:bg-[#181410] hover:text-[#e0d8c4] rounded-md cursor-pointer text-sm ${isActive ? 'text-[#e0d8c4] bg-[#181410]' : 'text-[#c4b894]'}`}
              title={!isOpen ? item.name : undefined}
            >
              <svg className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#e8b040]' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} /></svg>
              {isOpen && <span className="whitespace-nowrap">{item.name}</span>}
            </div>
          );
        })}
      </div>
      <div className={`pt-4 border-t border-[#2c2618] mt-auto relative mx-2 ${isOpen ? 'px-2' : 'flex justify-center'}`}>
        {isOpen ? (
          <div className="flex items-center justify-between text-lg relative w-full">
            <div className="w-2 h-2 rounded-full bg-[#8aac5a]" title="System Online"></div>
            <div className="flex space-x-3">
              <div className="relative">
                <button onClick={() => setShowNotifPanel(!showNotifPanel)} className="hover:text-[#e0d8c4] transition-colors relative block">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                  {notifications.filter((n: any) => !n.read).length > 0 && (
                    <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-[#100e0a]"></span>
                  )}
                </button>
              </div>
              <button onClick={onSettingsClick} className="hover:text-[#e0d8c4] cursor-pointer" title="Settings">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="w-2 h-2 rounded-full bg-[#8aac5a]" title="System Online"></div>
        )}
      </div>
    </nav>
  );
};

const getAgentColor = (name: string) => {
  const n = name.toLowerCase();
  if (n === 'scout') return 'text-emerald-500';
  if (n === 'quill') return 'text-purple-400';
  if (n === 'henry') return 'text-blue-500';
  if (n === 'alex') return 'text-indigo-400';
  if (n === 'mia') return 'text-pink-400';
  if (n === 'sam') return 'text-orange-400';
  return 'text-[#e8b040]';
};

const ActivityIcon = ({ type, agentName }: { type: string, agentName: string }) => {
  const colorClass = getAgentColor(agentName);
  
  if (type === 'status_change') {
    return (
      <div className={`w-6 h-6 rounded-md bg-[#181410] flex items-center justify-center ${colorClass}`}>
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
      </div>
    );
  }
  
  if (type === 'comment') {
    return (
      <div className={`w-6 h-6 rounded-md bg-[#181410] flex items-center justify-center ${colorClass}`}>
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
      </div>
    );
  }

  // Default / Activity / Delegated (Pulse wave)
  return (
    <div className={`w-6 h-6 rounded-md bg-[#181410] flex items-center justify-center ${colorClass}`}>
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
    </div>
  );
};

const ActivityFeedContent = ({ activities = [] }: { activities?: LiveActivity[] }) => (
  <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-100px)] custom-scrollbar pb-20">
    {activities.length === 0 ? (
      <div className="text-[#6a5c40] text-xs">No live activities yet.</div>
    ) : (
      activities.map(act => (
        <div key={act.id} className="bg-[#120f0b] rounded-xl p-4 shadow-sm flex flex-col gap-2">
          <div className="flex items-center space-x-2">
            <ActivityIcon type={act.type} agentName={act.agentName} />
            <span className={`text-xs font-bold ${getAgentColor(act.agentName)}`}>{act.agentName}</span>
          </div>
          <p className="text-[11px] text-[#8c8266] leading-relaxed line-clamp-3">{act.text}</p>
        </div>
      ))
    )}
  </div>
);

// Inline SVG Avatar Components
const AgentAvatar = ({ type }: { type: 'alex' | 'henry' | 'claw' }) => {
  if (type === 'alex') {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 drop-shadow-lg">
        <defs>
          <linearGradient id="alexGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="20" fill="url(#alexGradient)" />
        <path d="M18 18h12v16H18z" fill="#cbd5e1" opacity="0.9" />
        <rect x="20" y="20" width="8" height="2" fill="#475569" />
        <circle cx="20" cy="14" r="4" fill="#fca5a5" />
        <circle cx="20" cy="14" r="3.5" stroke="#334155" strokeWidth="0.5" fill="none" />
        <circle cx="20" cy="14" r="2" fill="#1e293b" />
        <circle cx="28" cy="14" r="4" fill="#fca5a5" />
        <circle cx="28" cy="14" r="3.5" stroke="#334155" strokeWidth="0.5" fill="none" />
        <circle cx="28" cy="14" r="2" fill="#1e293b" />
        <path d="M18 18h12v16H18z" fill="none" stroke="#94a3b8" strokeWidth="0.5" />
        <circle cx="20" cy="28" r="1.5" fill="#1e293b" />
        <circle cx="28" cy="28" r="1.5" fill="#1e293b" />
        <path d="M20 32q4 3 8 0" stroke="#334155" strokeWidth="1" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="8" r="3" fill="#fbbf24" />
      </svg>
    );
  }
  if (type === 'henry') {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 drop-shadow-lg">
        <defs>
          <linearGradient id="henryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="20" fill="url(#henryGradient)" />
        <path d="M18 20h12v12H18z" fill="#fda4af" />
        <rect x="20" y="22" width="8" height="1" fill="#881337" opacity="0.3" />
        <circle cx="20" cy="16" r="4" fill="#fecdd3" />
        <circle cx="28" cy="16" r="4" fill="#fecdd3" />
        <circle cx="20" cy="16" r="2" fill="#be185d" />
        <circle cx="28" cy="16" r="2" fill="#be185d" />
        <path d="M20 26q4 4 8 0" stroke="#881337" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="8" r="4" fill="#fbbf24" />
        <path d="M22 10l2-4 2 4" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-12 h-12 drop-shadow-lg">
      <defs>
        <linearGradient id="clawGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#clawGradient)" />
      <path d="M16 20h24v16H16z" fill="#fef3c7" />
      <line x1="18" y1="24" x2="30" y2="24" stroke="#d97706" strokeWidth="1.5" />
      <line x1="18" y1="28" x2="30" y2="28" stroke="#d97706" strokeWidth="1.5" />
      <line x1="18" y1="32" x2="30" y2="32" stroke="#d97706" strokeWidth="1.5" />
      <path d="M22 20l2-4 2 4" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="8" r="4" fill="#fbbf24" />
      <path d="M18 36h12v-2H18z" fill="#b45309" />
      <circle cx="19" cy="35" r="1" fill="#78350f" />
      <circle cx="24" cy="35" r="1" fill="#78350f" />
      <circle cx="29" cy="35" r="1" fill="#78350f" />
    </svg>
  );
};

// Pixel art office layout renderer (from office_layout.html)
  const PixelOfficeCanvas = ({ agents, activeTeam }: { agents: Agent[], activeTeam: string }) => {
    const agentsRef = useRef(agents);
    const agentPositionsRef = useRef<Record<string, {x: number, y: number}>>({});
    useEffect(() => {
      agentsRef.current = agents;
    }, [agents]);

    const frameIdRef = useRef<number>(0);
    useEffect(() => {
      const canvas = document.getElementById('office-canvas') as HTMLCanvasElement;
      if (!canvas) return;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
      if (!ctx) return;
      
      
      const SCALE = 4;
      const W = canvas.width / SCALE, H = canvas.height / SCALE;
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.imageSmoothingEnabled = false;
      
      function drawText(text: string, x: number, y: number, size: number, color: string, align: 'left'|'center' = 'left') {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = `bold ${size * SCALE}px monospace`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x * SCALE, y * SCALE);
        ctx.restore();
      }
      function measureTextWidth(text: string, size: number) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = `bold ${size * SCALE}px monospace`;
        const w = ctx.measureText(text).width / SCALE;
        ctx.restore();
        return w;
      }

      const isComms = activeTeam === 'Ava';
      const PAL = {
        wall: isComms ? '#a6b6cb' : '#cbb6a6',
        wallTop: isComms ? '#c3d1e2' : '#e2d1c3',
        wallShadow: '#261b1b',
        floorA: isComms ? '#d0d8e0' : '#e6ccaf',
        floorALine: isComms ? '#b0c0d0' : '#d4b796',
        floorB: isComms ? '#d0d8e0' : '#e6ccaf',
        floorBLine: isComms ? '#b0c0d0' : '#d4b796',
        rugRed1: isComms ? '#5c55c4' : '#c45c55', // Purple rug for comms
        rugRed2: isComms ? '#756bda' : '#da756b',
        rugTeal1: isComms ? '#824a7c' : '#4a827c',
        rugTeal2: isComms ? '#a65b9d' : '#5ba69d',
        wood: '#ad7e59',
        woodDark: '#8a5c3c',
        cabinet: '#9ba0ab',
        cabinetDark: '#79808d',
        monitorBody: '#e1e3e8',
        monitorScreen: '#74c4a4',
        chair: '#5c544e',
        plantPot: '#b37652',
        plantLeaf: '#68a164',
        plantLeafDark: '#457a41',
        couch: '#d48a6a',
        couchDark: '#b56d50',
        couchCushion: '#de9b7e',
        window: '#cbebf4',
        windowFrame: '#261b1b',
        painting1: '#7db0c4',
        painting2: '#e5a56b',
        bookshelf: '#ad7e59',
        book1: '#e56b5c',
        book2: '#5c96e5',
        book3: '#e5c45c',
        vendBody: '#6a7d9c',
        vendScreen: '#cbebf4'
      };

      function rect(x: number, y: number, w: number, h: number, color: string) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      }

      function drawAvatarTop(x: number, y: number, agent: Agent, bob: number, isMoving: boolean, t: number) {
        const yy = y + Math.sin(bob) * 0.6;
        rect(x - 6, yy + 1, 12, 8, agent.shirt || '#e0674b');
        rect(x - 2, yy - 2, 4, 3, agent.skin || '#e8b98a');
        rect(x - 5, yy - 8, 10, 8, agent.skin || '#e8b98a');
        rect(x - 5, yy - 9, 10, 4, agent.hair || '#3a2a20');
        rect(x - 6, yy - 7, 2, 4, agent.hair || '#3a2a20');
        rect(x + 4, yy - 7, 2, 4, agent.hair || '#3a2a20');
        
        if (agent.status === 'working' && !isMoving) {
           const time = t * 0.015;
           const h1 = Math.sin(time) * 1.5;
           const h2 = Math.cos(time * 1.2) * 1.5;
           rect(x - 3, yy - 14 + h1, 2, 2, agent.skin || '#e8b98a');
           rect(x + 1, yy - 14 + h2, 2, 2, agent.skin || '#e8b98a');
        }
      }

      function drawSpeechBubble(x: number, y: number, text: string) {
        let display = text.length > 22 ? text.substring(0, 20) + "..." : text;
        const tw = measureTextWidth(display, 7);
        const w = tw + 8;
        const h = 14;
        const bx = x - w/2;
        const by = y - h - 16;

        // border
        ctx.fillStyle = '#2c2618';
        ctx.fillRect(bx-1, by-1, w+2, h+2);
        
        // body
        ctx.fillStyle = '#e0d8c4';
        ctx.fillRect(bx, by, w, h);
        
        // tail border
        ctx.fillStyle = '#2c2618';
        ctx.beginPath();
        ctx.moveTo(x - 4, by + h);
        ctx.lineTo(x + 4, by + h);
        ctx.lineTo(x, by + h + 5);
        ctx.fill();
        
        // tail body
        ctx.fillStyle = '#e0d8c4';
        ctx.beginPath();
        ctx.moveTo(x - 2, by + h);
        ctx.lineTo(x + 2, by + h);
        ctx.lineTo(x, by + h + 3);
        ctx.fill();
        
        drawText(display, x, by + h/2 + 0.5, 7, '#0c0a08', 'center');
      }

      function drawAgentTag(x: number, y: number, name: string, status: string) {
        const statusColor = status === 'working' ? '#5b8dd9' : status === 'lead' ? '#d9a95b' : '#6bbf6b';
        const w = Math.max(24, measureTextWidth(name, 7) + 10);
        rect(x - w / 2, y - 10, w, 10, '#1c1830');
        rect(x - w / 2, y - 10, 3, 10, statusColor);
        drawText(name, x - w / 2 + 6, y - 5, 7, '#f4ecff');
      }

      function drawFloor(x: number, y: number, w: number, h: number, base: string, line: string, vertical: boolean) {
        rect(x, y, w, h, base);
        ctx.strokeStyle = line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (vertical) {
          for (let i = x; i < x + w; i += 8) {
            ctx.moveTo(i + 0.5, y);
            ctx.lineTo(i + 0.5, y + h);
          }
        } else {
          for (let j = y; j < y + h; j += 8) {
            ctx.moveTo(x, j + 0.5);
            ctx.lineTo(x + w, j + 0.5);
          }
        }
        ctx.stroke();
      }

      function drawRug(x: number, y: number, w: number, h: number, c1: string, c2: string) {
        rect(x, y, w, h, c1);
        rect(x + 4, y + 4, w - 8, h - 8, c2);
      }

      function drawDesk(x: number, y: number, facing: 'down' | 'up') {
        const w = 44;
        const h = 20;
        const outline = '#2b211d';
        const woodTop = '#c68d72';
        const woodFront = '#9e624b';
        const woodDrawers = '#ad725c';
        const woodDrawersFront = '#8c503b';
        const monitorBody = '#dcd4c7';
        const screen = '#262829';
        const screenLight = '#3b3f42';
        
        if (facing === 'down') {
          // Desk Legs (back)
          rect(x + 2, y + 15, 4, 10, outline);
          rect(x + 3, y + 15, 2, 9, woodFront);
          
          // Drawers (right side)
          rect(x + 30, y + 15, 12, 14, outline);
          rect(x + 31, y + 15, 10, 13, woodDrawersFront);
          rect(x + 32, y + 17, 8, 4, woodDrawers);
          rect(x + 32, y + 23, 8, 4, woodDrawers);
          rect(x + 35, y + 18, 2, 1, outline);
          rect(x + 35, y + 24, 2, 1, outline);
          
          // Desk Legs (front left)
          rect(x + 2, y + 15, 4, 14, outline);
          rect(x + 3, y + 15, 2, 13, woodFront);
          
          // Desk Top
          rect(x, y, w, h, outline);
          rect(x + 1, y + 1, w - 2, h - 4, woodTop);
          rect(x + 1, y + h - 3, w - 2, 2, woodFront);
          
          // Monitor Base
          rect(x + 16, y - 2, 12, 6, outline);
          rect(x + 17, y - 2, 10, 5, monitorBody);
          
          // Monitor Body
          rect(x + 13, y - 16, 18, 16, outline);
          rect(x + 14, y - 15, 16, 14, monitorBody);
          
          // Monitor Screen
          rect(x + 15, y - 13, 14, 10, outline);
          rect(x + 16, y - 12, 12, 8, screen);
          rect(x + 17, y - 10, 2, 1, screenLight);
          rect(x + 17, y - 8, 4, 1, screenLight);
          
          // Keyboard
          rect(x + 11, y + 6, 20, 6, outline);
          rect(x + 12, y + 7, 18, 4, monitorBody);
          for (let i = 0; i < 5; i++) {
            rect(x + 14 + i * 3, y + 8, 2, 1, '#a89f91');
            rect(x + 13 + i * 3, y + 9, 2, 1, '#a89f91');
          }
          
          // Mouse
          rect(x + 34, y + 7, 4, 5, outline);
          rect(x + 35, y + 8, 2, 3, monitorBody);
          rect(x + 35, y + 6, 1, 1, outline);
          rect(x + 33, y + 5, 2, 1, outline);
          
          // Stool
          const sy = y + 24;
          const sx = x + 15;
          rect(sx + 2, sy + 6, 3, 7, outline);
          rect(sx + 9, sy + 6, 3, 7, outline);
          rect(sx + 3, sy + 6, 1, 6, '#7a422d');
          rect(sx + 10, sy + 6, 1, 6, '#7a422d');
          rect(sx + 3, sy + 10, 8, 2, outline);
          rect(sx + 4, sy + 10, 6, 1, '#7a422d');
          rect(sx, sy, 14, 7, outline);
          rect(sx + 1, sy + 1, 12, 5, woodTop);
          rect(sx + 1, sy + 4, 12, 2, woodFront);
        } else {
          // Facing up
          const sy = y - 12;
          const sx = x + 15;
          rect(sx + 2, sy + 6, 3, 7, outline);
          rect(sx + 9, sy + 6, 3, 7, outline);
          rect(sx + 3, sy + 6, 1, 6, '#7a422d');
          rect(sx + 10, sy + 6, 1, 6, '#7a422d');
          rect(sx + 3, sy + 10, 8, 2, outline);
          rect(sx + 4, sy + 10, 6, 1, '#7a422d');
          rect(sx, sy, 14, 7, outline);
          rect(sx + 1, sy + 1, 12, 5, woodTop);
          rect(sx + 1, sy + 4, 12, 2, woodFront);
          
          // Desk Legs
          rect(x + 2, y + h, 4, 12, outline);
          rect(x + 3, y + h, 2, 11, woodFront);
          rect(x + w - 6, y + h, 4, 12, outline);
          rect(x + w - 5, y + h, 2, 11, woodFront);
          
          // Desk Top
          rect(x, y, w, h, outline);
          rect(x + 1, y + 1, w - 2, h - 4, woodTop);
          rect(x + 1, y + h - 3, w - 2, 2, woodFront);
          
          // Back of Monitor Base
          rect(x + 16, y + 4, 12, 6, outline);
          rect(x + 17, y + 5, 10, 4, monitorBody);
          
          // Back of Monitor Body
          rect(x + 13, y - 8, 18, 16, outline);
          rect(x + 14, y - 7, 16, 14, monitorBody);
        }
      }

      function drawCabinet(x: number, y: number, w: number, h: number) {
        rect(x, y, w, h, PAL.cabinet);
        rect(x, y, w, 3, PAL.cabinetDark);
        for (let i = 1; i < h / 10; i++) {
          rect(x + 2, y + i * 10, w - 4, 1, PAL.cabinetDark);
        }
        rect(x + w / 2 - 1, y + 4, 2, 4, '#2b2b36');
      }

      function drawBookshelf(x: number, y: number, w: number, h: number) {
        rect(x, y, w, h, PAL.bookshelf);
        rect(x + 2, y + 2, w - 4, h - 4, '#4a2f1a');
        const cols = [PAL.book1, PAL.book2, PAL.book3];
        let i = 0;
        for (let by = y + 4; by < y + h - 4; by += 6) {
          for (let bx = x + 3; bx < x + w - 4; bx += 3) {
            rect(bx, by, 2, 5, cols[i % 3]);
            i++;
          }
        }
      }

      function drawPlant(x: number, y: number) {
        rect(x, y + 14, 14, 9, PAL.plantPot);
        rect(x + 1, y + 13, 12, 2, PAL.plantPot);
        rect(x + 5, y + 2, 4, 13, PAL.plantLeafDark);
        rect(x - 2, y + 5, 8, 6, PAL.plantLeaf);
        rect(x + 8, y + 3, 8, 6, PAL.plantLeaf);
        rect(x + 2, y - 2, 7, 6, PAL.plantLeafDark);
      }

      function drawPainting(x: number, y: number, w: number, h: number, color: string) {
        rect(x - 1, y - 1, w + 2, h + 2, PAL.windowFrame);
        rect(x, y, w, h, color);
      }

      function drawWindow(x: number, y: number, w: number, h: number) {
        rect(x - 1, y - 1, w + 2, h + 2, PAL.windowFrame);
        rect(x, y, w, h, PAL.window);
        rect(x + w / 2 - 1, y, 2, h, PAL.windowFrame);
      }

      function drawCouchH(x: number, y: number, w: number, facing: 'down' | 'up') {
        const backY = facing === 'down' ? y : y + w * 0;
        rect(x, y, w, 18, PAL.couchDark);
        rect(x + 2, y + 2, w - 4, 10, PAL.couch);
        for (let cx = x + 4; cx < x + w - 6; cx += 12) {
          rect(cx, y + 3, 9, 8, PAL.couchCushion);
        }
      }

      function drawCouchV(x: number, y: number, h: number) {
        rect(x, y, 18, h, PAL.couchDark);
        rect(x + 2, y + 2, 10, h - 4, PAL.couch);
        for (let cy = y + 4; cy < y + h - 6; cy += 12) {
          rect(x + 3, cy, 8, 9, PAL.couchCushion);
        }
      }

      function drawCoffeeTable(x: number, y: number, w: number, h: number) {
        rect(x, y, w, h, PAL.woodDark);
        rect(x + 2, y + 2, w - 4, h - 4, PAL.wood);
      }

      function drawVending(x: number, y: number) {
        rect(x, y, 20, 34, PAL.vendBody);
        rect(x + 2, y + 2, 16, 22, PAL.vendScreen);
        ctx.globalAlpha = 0.5;
        rect(x + 4, y + 4, 4, 4, '#ffffff');
        rect(x + 10, y + 8, 4, 4, '#ffffff');
        rect(x + 6, y + 14, 4, 4, '#ffffff');
        ctx.globalAlpha = 1;
        rect(x + 2, y + 26, 16, 4, '#20283a');
      }

      function drawMonitorGlow(x: number, y: number, phase: number, facing: 'down' | 'up') {
        if (facing === 'up') return;
        const g = 0.3 + 0.5 * Math.sin(phase);
        ctx.globalAlpha = g;
        rect(x + 16, y - 12, 12, 8, '#5c646b'); 
        ctx.globalAlpha = 1;
      }

      function drawSteam(x: number, y: number, t: number, seed: number) {
        for (let i = 0; i < 3; i++) {
          const cy = (t * 0.02 + i * 18 + seed) % 18;
          const sy = y - cy;
          const sx = x + Math.sin(t * 0.01 + i + seed) * 2;
          ctx.globalAlpha = Math.max(0, 0.45 - cy / 18 * 0.45);
          rect(sx, sy, 2, 2, '#ffffff');
          ctx.globalAlpha = 1;
        }
      }

      const WT = 8;

      // Agent position helpers
      const agentPositions = agents.map((agent, idx) => {
        const deskCol = agent.desk.col;
        const deskRow = agent.desk.row;
        const offsetX = (deskCol - 1) * 22;
        const offsetY = (deskRow - 1) * 22;
        return { x: offsetX + 20, y: offsetY + 20, agent, idx };
      });

      const topRect = { x: 10, y: 10, w: 380, h: 140 };
      const bottomRect = { x: 10, y: 150, w: 380, h: 140 };

      const roomTopLeft = { x: 18, y: 18, w: 180, h: 124 };
      const roomTopRight = { x: 206, y: 18, w: 176, h: 124 };
      const roomBotLeft = { x: 18, y: 150, w: 180, h: 132 };
      const roomBotRight = { x: 206, y: 150, w: 176, h: 132 };

      function drawWalls() {
        rect(topRect.x, topRect.y, topRect.w, topRect.h, PAL.wall);
        rect(bottomRect.x, bottomRect.y, bottomRect.w, bottomRect.h, PAL.wall);
        rect(topRect.x, topRect.y, topRect.w, 3, PAL.wallTop);
        rect(topRect.x, topRect.y + topRect.h - 3, topRect.w, 3, PAL.wallShadow);
        rect(bottomRect.x, bottomRect.y + bottomRect.h - 3, bottomRect.w, 3, PAL.wallShadow);
        rect(topRect.x + topRect.w - 3, topRect.y, 3, topRect.h, PAL.wallShadow);
        rect(bottomRect.x + bottomRect.w - 3, bottomRect.y, 3, bottomRect.h, PAL.wallShadow);
      }

      function carveFloors() {
        drawFloor(roomTopLeft.x, roomTopLeft.y, roomTopLeft.w, roomTopLeft.h, PAL.floorA, PAL.floorALine, false);
        drawFloor(roomTopRight.x, roomTopRight.y, roomTopRight.w, roomTopRight.h, PAL.floorA, PAL.floorALine, false);
        drawFloor(roomBotLeft.x, roomBotLeft.y, roomBotLeft.w, roomBotLeft.h, PAL.floorB, PAL.floorBLine, true);
        drawFloor(roomBotRight.x, roomBotRight.y, roomBotRight.w, roomBotRight.h, PAL.floorB, PAL.floorBLine, true);

        // Doors
        drawFloor(198, 65, 8, 30, PAL.floorA, PAL.floorALine, false); // TR to Hall V
        drawFloor(198, 205, 8, 30, PAL.floorB, PAL.floorBLine, true); // BR to Hall V
        drawFloor(55, 142, 40, 8, PAL.floorA, PAL.floorALine, false); // TL to Hall H
        drawFloor(225, 142, 40, 8, PAL.floorA, PAL.floorALine, false); // TR to Hall H
      }

      function drawExteriorDetails() {
        drawWindow(50, 11, 34, 6);
        drawWindow(280, 11, 34, 6);
        drawWindow(11, 190, 6, 30);
      }

      function drawDevRoomTopLeft(t: number) {
        const r = roomTopLeft;
        const desks = [
          { x: r.x + 30, y: r.y + 30, facing: 'down' },
          { x: r.x + 110, y: r.y + 30, facing: 'down' }
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i, d.facing as 'down' | 'up');
        });
        drawCabinet(r.x + 140, r.y + 80, 24, 30);
        drawPlant(r.x + 5, r.y + 5);
        drawPlant(r.x + 155, r.y + 90);
      }

      function drawLoungeTopRight(t: number) {
        const r = roomTopRight;
        drawRug(r.x + 30, r.y + 20, 100, 70, PAL.rugRed1, PAL.rugRed2);
        drawCouchH(r.x + 50, r.y + 26, 60, 'down');
        drawCouchH(r.x + 50, r.y + 70, 60, 'up');
        drawCouchV(r.x + 35, r.y + 35, 40);
        drawCoffeeTable(r.x + 64, r.y + 48, 32, 18);
        drawPlant(r.x + 5, r.y + 5);
        drawPlant(r.x + 150, r.y + 5);
      }

      function drawDevRoomBotLeft(t: number) {
        const r = roomBotLeft;
        const desks = [
          { x: r.x + 16, y: r.y + 24, facing: 'down' },
          { x: r.x + 68, y: r.y + 24, facing: 'down' },
          { x: r.x + 120, y: r.y + 24, facing: 'down' },
          { x: r.x + 16, y: r.y + 80, facing: 'down' },
          { x: r.x + 68, y: r.y + 80, facing: 'down' },
          { x: r.x + 120, y: r.y + 80, facing: 'down' }
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4, d.facing as 'down' | 'up');
        });
        drawPlant(r.x + 5, r.y + 110);
      }

      function drawRelaxRoomBotRight(t: number) {
          const r = roomBotRight;
          
          // Put one fridge to the left of the door (door starts at r.x + 34)
          drawVending(r.x + 10, r.y + 10);
          
          // Put the other fridge on the far right, next to the plant
          drawVending(r.x + 126, r.y + 10);
          
          // Big dining table
          drawCoffeeTable(r.x + 50, r.y + 50, 80, 24);
          
          drawPlant(r.x + r.w - 24, r.y + 10);
          drawPlant(r.x + r.w - 24, r.y + 96);
        }

      let t0 = 0;

                  function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
            const safeX = (x: number) => Math.max(16, Math.min(x, 384));
            const safeY = (y: number) => Math.max(16, Math.min(y, 284));
            
            px = safeX(px); py = safeY(py);
            tx = safeX(tx); ty = safeY(ty);

            const roomTL = px < 202 && py < 146;
            const roomTR = px >= 202 && py < 146;
            const roomBL = px < 202 && py >= 146;
            const roomBR = px >= 202 && py >= 146;

            const targetTL = tx < 202 && ty < 146;
            const targetTR = tx >= 202 && ty < 146;
            const targetBL = tx < 202 && ty >= 146;
            const targetBR = tx >= 202 && ty >= 146;
            
            let localTx = tx;
            let localTy = ty;
            
            // Central hallway cross points
            const DOOR_TL_TR = { x: 202, y: 80 };
            const DOOR_BL_BR = { x: 202, y: 220 };
            const DOOR_TL_BL = { x: 75, y: 146 };
            const DOOR_TR_BR = { x: 250, y: 146 };

            // Determine local target based on room transitions
            if (roomTL && !targetTL) {
                if (targetTR || targetBR) { localTx = DOOR_TL_TR.x; localTy = DOOR_TL_TR.y; }
                else { localTx = DOOR_TL_BL.x; localTy = DOOR_TL_BL.y; }
            } else if (roomTR && !targetTR) {
                if (targetTL || targetBL) { localTx = DOOR_TL_TR.x; localTy = DOOR_TL_TR.y; }
                else { localTx = DOOR_TR_BR.x; localTy = DOOR_TR_BR.y; }
            } else if (roomBL && !targetBL) {
                if (targetTL || targetTR) { localTx = DOOR_TL_BL.x; localTy = DOOR_TL_BL.y; }
                else { localTx = DOOR_BL_BR.x; localTy = DOOR_BL_BR.y; }
            } else if (roomBR && !targetBR) {
                if (targetTR || targetTL) { localTx = DOOR_TR_BR.x; localTy = DOOR_TR_BR.y; }
                else { localTx = DOOR_BL_BR.x; localTy = DOOR_BL_BR.y; }
            }

            // Cross-door jumps to prevent wall clipping
            if (roomTL && !targetTL && px >= 170 && py < 95 && (targetTR || targetBR)) return { x: 225, y: DOOR_TL_TR.y };
            if (roomTR && !targetTR && px <= 225 && py < 95 && (targetTL || targetBL)) return { x: 170, y: DOOR_TL_TR.y };
            
            if (roomTL && !targetTL && py >= 115 && px < 95 && targetBL) return { x: DOOR_TL_BL.x, y: 175 };
            if (roomBL && !targetBL && py <= 175 && px < 95 && (targetTL || targetTR)) return { x: DOOR_TL_BL.x, y: 115 };
            
            if (roomBL && !targetBL && px >= 170 && py > 195 && targetBR) return { x: 225, y: DOOR_BL_BR.y };
            if (roomBR && !targetBR && px <= 225 && py > 195 && (targetBL || targetTL)) return { x: 170, y: DOOR_BL_BR.y };
            
            if (roomTR && !targetTR && py >= 115 && px > 225 && targetBR) return { x: DOOR_TR_BR.x, y: 175 };
            if (roomBR && !targetBR && py <= 175 && px > 225 && (targetTR || targetTL)) return { x: DOOR_TR_BR.x, y: 115 };

            // Intra-room obstacle avoidance
            if (roomTL) {
                if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
                    if (py < 100 && localTy > 100) return { x: px, y: 105 };
                    if (py > 100 && localTy < 100) return { x: localTx, y: 105 };
                }
            } else if (roomTR) {
                const inCouchX = (x: number) => x >= 230 && x <= 325;
                const inCouchY = (y: number) => y >= 50 && y <= 115;
                const pxInside = inCouchX(px) && inCouchY(py);
                const txInside = inCouchX(localTx) && inCouchY(localTy);
                
                if (!pxInside && txInside) {
                    if (px < 335) {
                        if (py < 125) return { x: px, y: 125 };
                        return { x: 345, y: 125 };
                    }
                    if (px >= 335) {
                        if (py > localTy && Math.abs(px - localTx) > 5) return { x: 345, y: localTy };
                    }
                } else if (pxInside && !txInside) {
                    if (px < 335) return { x: 345, y: py };
                } else if (!pxInside && !txInside) {
                    if (px > 225 && localTx <= 225) {
                        if (py < 124) return { x: px, y: 125 };
                        if (Math.abs(px - localTx) > 5) return { x: localTx, y: 125 };
                    }
                    if (px < 335 && localTx >= 335) {
                        if (py < 124) return { x: px, y: 125 };
                        if (Math.abs(px - localTx) > 5) return { x: localTx, y: 125 };
                    }
                }
            } else if (roomBL) {
                if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
                    if (py < 190 && localTy > 190) return { x: px, y: 195 };
                    if (py > 190 && localTy < 190) return { x: localTx, y: 195 };
                }
            } else if (roomBR) {
                const inTableX = (x: number) => x >= 240 && x <= 350;
                const inTableY = (y: number) => y >= 185 && y <= 240;
                
                if (inTableX(localTx) && inTableY(localTy)) localTy = 175;

                const blockedYGeneral = (x: number) => inTableX(x) && (inTableY(py) || inTableY(localTy) || (py < 185 && localTy > 240) || (py > 240 && localTy < 185));
                const blockedXGeneral = (y: number) => inTableY(y) && (inTableX(px) || inTableX(localTx) || (px < 240 && localTx > 350) || (px > 350 && localTx < 240));

                const safeX = !blockedXGeneral(py);
                const safeY = !blockedYGeneral(px);

                const canXThenY = safeX && !blockedYGeneral(localTx);
                const canYThenX = safeY && !blockedXGeneral(localTy);

                if (canXThenY && Math.abs(px - localTx) > 5) return { x: localTx, y: py };
                if (canYThenX && Math.abs(py - localTy) > 5) return { x: px, y: localTy };
                
                if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
                   if (py < 185) {
                       if (px < 295) return { x: 235, y: 175 };
                       else return { x: 355, y: 175 };
                   } else {
                       if (px < 295) return { x: 235, y: 245 };
                       else return { x: 355, y: 245 };
                   }
                }
            }
            
            return { x: localTx, y: localTy };
        }
      
      function frame(t: number) {
        ctx.clearRect(0, 0, W, H);
        drawWalls();
        carveFloors();
        drawExteriorDetails();

        drawDevRoomTopLeft(t);
        drawLoungeTopRight(t);
        drawDevRoomBotLeft(t);
        drawRelaxRoomBotRight(t);

        // Draw animated agent sprites (pixel-art avatars)
        agentsRef.current.forEach((agent, idx) => {
          let targetX = 0;
          let targetY = 0;
          
          if (agent.status === 'idle') {
            const idleOffsets = [
                { x: 80, y: 36 }, // Leo: Top couch center
                { x: 60, y: 36 }, // Alex: Top couch left
                { x: 100, y: 36 }, // Mia: Top couch right
                { x: 45, y: 55 }  // Sam: Left vertical couch
            ];
            const offset = idleOffsets[idx % idleOffsets.length];
            targetX = roomTopRight.x + offset.x;
            targetY = roomTopRight.y + offset.y;
          } else if (agent.status === 'working') {
            if (agent.id === 'leo') {
                targetX = roomTopLeft.x + 52;
                targetY = roomTopLeft.y + 56;
            } else {
                const cols = [roomBotLeft.x + 16, roomBotLeft.x + 68, roomBotLeft.x + 120];
                const rows = [roomBotLeft.y + 24, roomBotLeft.y + 80];
                const col = agent.desk?.col || 1;
                const row = agent.desk?.row || 1;
                targetX = cols[col - 1] + 22;
                targetY = rows[row - 1] + 26;
            }
          } else if (agent.status === 'wandering') {
              const speedX = 0.0004 + (idx * 0.0001);
              const speedY = 0.0006 + (idx * 0.0001);
              const radiusX = 30 + (idx * 15);
              const radiusY = 15 + (idx * 8);
              targetX = roomBotRight.x + 80 + Math.cos(t * speedX + idx * 2) * radiusX;
              targetY = roomBotRight.y + 100 + Math.sin(t * speedY + idx * 2) * radiusY;
          } else {
            targetX = roomBotLeft.x + 38;
            targetY = roomBotLeft.y + 50;
          }
          
          let pos = agentPositionsRef.current[agent.id];
          if (!pos) {
            pos = { x: targetX, y: targetY };
            agentPositionsRef.current[agent.id] = pos;
          }
          
          // Determine next waypoint instead of going straight to target
          const wp = getNextWaypoint(pos.x, pos.y, targetX, targetY);
          
          // Move towards waypoint at a steady speed rather than purely interpolating
          // This makes the walking look more like a game character than a floating ghost
          const dx = wp.x - pos.x;
          const dy = wp.y - pos.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          const speed = 1.2;
          if (dist > speed) {
            pos.x += (dx / dist) * speed;
            pos.y += (dy / dist) * speed;
          } else {
            pos.x = wp.x;
            pos.y = wp.y;
          }
          
          const isMoving = dist > 1.0;
          
          const floatY = Math.sin(t * 0.004 + (agent.seed || idx)) * 0.6;
          const bobPhase = (t || 0) * (isMoving ? 0.012 : 0.004) + (agent.seed || idx);
          
          // Important: we need to reset transform before drawing avatars too?
          // No, pixel art should be drawn scaled. drawText already saves/restores.
          ctx.save();
          ctx.setTransform(4, 0, 0, 4, 0, 0);
          drawAvatarTop(pos.x, pos.y + floatY, agent, bobPhase, isMoving, t);
          ctx.restore();
          
          drawAgentTag(pos.x, pos.y - 10 + floatY, agent.name, agent.status);
          
          if (agent.currentMessage) {
            drawSpeechBubble(pos.x, pos.y + floatY, agent.currentMessage);
          }
        });

        const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);

        frameIdRef.current = requestAnimationFrame(frame);
      }
      frameIdRef.current = requestAnimationFrame(frame);

      return () => {
        // Cancel any pending animation frames
        cancelAnimationFrame(frameIdRef.current);
      };
    }, [activeTeam]);

    return <canvas id="office-canvas" width={1600} height={1200} className="w-full h-full object-contain" />;
  };


const isTaskRequest = (text: string) => {
  const lower = text.toLowerCase();
  
  if (lower.length < 20 && (lower.includes('up?') || lower.includes('hello') || lower.includes('hi') || lower.startsWith('are you'))) {
    return false;
  }

  const actionVerbs = ['create', 'make', 'build', 'write', 'add', 'fix', 'update', 'change', 'delete', 'remove', 'implement', 'refactor', 'setup', 'generate', 'can you', 'could you', 'please'];
  
  for (const verb of actionVerbs) {
    if (lower.startsWith(verb) || 
        lower.startsWith(`can you ${verb}`) || 
        lower.startsWith(`please ${verb}`) ||
        lower.startsWith(`could you ${verb}`) ||
        lower.startsWith(`i need you to ${verb}`)) {
      return true;
    }
  }

  if (actionVerbs.some(verb => lower.includes(verb)) && lower.length > 25) {
      return true;
  }

  return false;
};

const OfficeView = ({ 
  tasks, setTasks, 
  messages, setMessages, 
  inputText, setInputText, 
  agents, setAgents,
  sessionId, setSessionId, isChatExpanded, setIsChatExpanded,
  addNotification,
  addLiveActivity,
  agentProfiles,
  directTarget,
  setDirectTarget,
  availableSessions = []
}: { 
  tasks: Task[]; setTasks: (tasks: Task[]) => void;
  messages: Array<{ sender: string; text: string; time: string; recipient?: string }>;
  setMessages: React.Dispatch<React.SetStateAction<Array<{ sender: string; text: string; time: string; recipient?: string }>>>;
  inputText: string;
  setInputText: React.Dispatch<React.SetStateAction<string>>;
  agents: Agent[];
  setAgents: React.Dispatch<React.SetStateAction<Agent[]>>;
  sessionId: string;
  setSessionId: (id: string) => void;
  isChatExpanded: boolean;
  setIsChatExpanded: (v: boolean) => void;
  addNotification: (title: string, msg: string, type?: 'agent' | 'success' | 'info') => void;
  addLiveActivity: (agentName: string, text: string, type: 'activity' | 'comment' | 'status_change' | 'delegated') => void;
  agentProfiles: Record<string, TeamMember>;
  directTarget: string;
  setDirectTarget: (target: string) => void;
  availableSessions?: string[];
}) => {
  // directTarget lifted to parent
  const [activeTabCat, setActiveTabCat] = useState<'Teams'|'Agents'>('Teams');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!chatContainerRef.current) return;
    const { scrollHeight, scrollTop, clientHeight } = chatContainerRef.current;
    if (scrollHeight - scrollTop <= clientHeight + 150) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatExpanded]);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const connectGateway = () => {
      try {
        const ws = new WebSocket('ws://127.0.0.1:18789');
        wsRef.current = ws;
        ws.onopen = () => {
          // Silently connected - suppress spam
          ws.send(JSON.stringify({ type: 'subscribe', topic: 'agent.*' }));
          ws.send(JSON.stringify({ type: 'subscribe', topic: 'task.*' }));
        };
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'agent.status' && data.payload) {
              const { agentId, status } = data.payload;
              setAgents(prev => prev.map(a => a.id === agentId ? { ...a, status } : a));
            }
            if (data.type === 'task.created' && data.payload) {
              setMessages(prev => [...prev, { sender: 'System', text: `📋 Gateway task created`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
            }
          } catch (e) { console.error('Gateway parse error:', e); }
        };
        ws.onerror = () => {
          console.error('Gateway error');
        };
        ws.onclose = () => {
          wsRef.current = null;
          // Suppress reconnection messages
        };
      } catch (e) { console.error('Gateway connection failed:', e); }
    };
    connectGateway();
    return () => { if (wsRef.current) wsRef.current.close(); };
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
        
    const msgLower = inputText.toLowerCase();
    
    // Simple session management
    if (msgLower === '/session' || msgLower === '/sessions') {
      setMessages(prev => [...prev, { 
        sender: 'System', 
        text: `Available sessions:\n${availableSessions.map(s => `- ${s}`).join('\n')}\n\nType /session <name> to switch.`, 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }]);
      setInputText('');
      return;
    }
    if (msgLower.startsWith('/session ')) {
      const newSession = msgLower.split(' ')[1].trim();
      setSessionId(newSession);
      
      // If it's a new session, initialize it
      setMessages((prev: any) => {
        if (!prev || prev.length === 0) {
          return [{ sender: 'System', text: `Switched to session: ${newSession}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }];
        }
        return prev;
      });
      
      setInputText('');
      return;
    }
    if (msgLower === '/clear' || msgLower.includes('start fresh')) {
      // 100% hard memory wipe by forcing a new cryptographic session ID
      const freshSessionId = `session-${Date.now()}`;
      setSessionId(freshSessionId);
      setInputText('');
      return;
    }
    
    let targetAgent: string | null = null;
    let taskText = inputText;
    
    // Check for @AgentName mention
    for (const agent of agents) {
      const atMention = '@' + agent.name.toLowerCase();
      if (msgLower.includes(atMention)) {
        targetAgent = agent.name;
        taskText = inputText.replace(new RegExp(`@${agent.name}\\b`, 'gi'), '').trim();
        break;
      }
    }
    
    if (!targetAgent) {
      targetAgent = directTarget;
    }
    if (targetAgent && taskText) {
      assignTaskToAgent(targetAgent, taskText, inputText);
    }
    
    setInputText('');
  };

  const assignTaskToAgent = (agentName: string, taskText: string, originalText: string) => {
    const initials = agentName ? agentName.substring(0, 2).toUpperCase() : 'XX';
    
    const isTask = isTaskRequest(taskText);
    
    // Always append the user's message to the chat
    setMessages(prev => [...prev, { sender: 'User', text: originalText, recipient: agentName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    
    let taskId;
    if (isTask && agentName !== 'Leo') {
      taskId = Date.now().toString();
      const newTask: Task = {
        id: taskId,
        title: taskText,
        description: `Assigned from Office chat`,
        status: 'in-progress',
        tag: 'Office',
        assignee: initials,
        createdAt: Date.now(),
        deadline: Date.now() + 7 * 24 * 60 * 60 * 1000,
      };
      setTasks([...tasks, newTask]);
    }
    
    setAgents(prev => prev.map(a => a.name === agentName ? { ...a, status: 'working' } : a));
    executeAgentCommand(agentName, taskText, setMessages, setAgents, agents, sessionId, setTasks, taskId, isTask, addNotification, false, addLiveActivity, agentProfiles);
  };

  return (
    <div className="flex-1 flex gap-6 h-[calc(100vh-4rem)]">
      {/* Office Floor Plan */}
      <div className={`bg-[#121214] border border-[#2c2618] rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-2xl transition-all duration-300 ${isChatExpanded ? 'hidden' : 'flex-[3]'}`}>
        <div className="flex justify-between items-center mb-6 z-10 bg-[#181410]/80 backdrop-blur px-4 py-3 rounded-xl border border-[#2c2618]">
          <div className="flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-mono text-xs uppercase tracking-wider text-[#e0d8c4]">Office Floorplan</span>
          </div>
        </div>

        <div className="flex-1 relative border border-[#2c2618] rounded-xl overflow-hidden flex items-center justify-center bg-[#16181d]">
          <div className="w-full h-full p-4">
            <PixelOfficeCanvas 
              agents={agents.filter(a => directTarget === 'Leo' ? ['Leo', 'Alex', 'Mia', 'Sam'].includes(a.name) : ['Ava', 'Kai', 'Nora'].includes(a.name))} 
              activeTeam={directTarget} 
            />
          </div>
        </div>
      </div>

      {/* Right Sidebar Panel */}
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
              {directTarget === 'Leo' ? (
                <>
                  <AgentPane agentName="Leo (Team Leader)" messages={messages.filter((m: any) => (m.sender === 'User' || m.sender === 'user') && (!m.recipient || m.recipient.toLowerCase() === 'leo') || m.sender === 'Leo' || m.sender === 'leo' || m.sender === 'System')} />
                  <AgentPane agentName="Alex (Coder)" messages={messages.filter((m: any) => m.recipient === 'alex' || m.sender === 'alex')} />
                  <AgentPane agentName="Mia (Designer)" messages={messages.filter((m: any) => m.recipient === 'mia' || m.sender === 'mia')} />
                  <AgentPane agentName="Sam (Product)" messages={messages.filter((m: any) => m.recipient === 'sam' || m.sender === 'sam')} />
                </>
              ) : (
                <>
                  <AgentPane agentName="Ava (Comms Leader)" messages={messages.filter((m: any) => (m.sender === 'User' || m.sender === 'user') && (!m.recipient || m.recipient.toLowerCase() === 'ava') || m.sender === 'Ava' || m.sender === 'ava' || m.sender === 'System')} />
                  <AgentPane agentName="Kai (Support)" messages={messages.filter((m: any) => m.recipient === 'kai' || m.sender === 'kai')} />
                  <AgentPane agentName="Nora (Social Media)" messages={messages.filter((m: any) => m.recipient === 'nora' || m.sender === 'nora')} />
                </>
              )}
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

        </div>

      </div>
    </div>
  );
};


const ExtensionsView = () => {
  const [waStatus, setWaStatus] = useState<string>('connecting');
  const [qrCode, setQrCode] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/wa/status');
        const data = await res.json();
        setWaStatus(data.status);
        setQrCode(data.qr);
      } catch (e) {
        setWaStatus('disconnected');
        setQrCode(null);
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3001/api/wa/logout', { method: 'POST' });
      setWaStatus('logged_out');
      setQrCode(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReconnect = async () => {
    try {
      setWaStatus('connecting');
      await fetch('http://localhost:3001/api/wa/reconnect', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartDaemon = async () => {
    try {
      setWaStatus('connecting');
      await fetch('/api/wa-daemon', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' })
      });
    } catch (e) {
      console.error(e);
      setWaStatus('disconnected');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#0c0a08] w-full h-full">
      <div className="bg-[#121214] border border-[#2c2618] rounded-2xl p-8 max-w-md w-full shadow-2xl flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6">
           <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
        </div>
        
        <h2 className="text-2xl font-bold text-[#e0d8c4] mb-2">WhatsApp Bridge</h2>
        <p className="text-[#8c8266] text-sm text-center mb-8 font-mono">Connect Mission Control to WhatsApp via Baileys. Managed by the Comms Team.</p>

        {waStatus === 'connected' ? (
          <div className="flex flex-col items-center w-full">
            <div className="bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 mb-6 w-full justify-center">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span>Connected & Active</span>
            </div>
            <button onClick={handleLogout} className="w-full bg-[#1a1610] hover:bg-[#2c2618] border border-[#2c2618] text-[#c85a4a] font-bold py-3 rounded-xl transition-colors">
              Disconnect Session
            </button>
          </div>
        ) : waStatus === 'qr_ready' && qrCode ? (
          <div className="flex flex-col items-center w-full">
            <div className="bg-white p-4 rounded-xl mb-6 shadow-xl">
              <img src={qrCode} alt="WhatsApp QR Code" className="w-48 h-48" />
            </div>
            <p className="text-[#e8b040] text-sm font-bold mb-2 animate-pulse">Scan with WhatsApp</p>
            <p className="text-[#6a5c40] text-xs text-center">Open WhatsApp on your phone, tap Menu or Settings and select Linked Devices.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center w-full">
            <div className="w-48 h-48 border-2 border-dashed border-[#2c2618] rounded-xl flex items-center justify-center mb-6 bg-[#0c0a08]">
               {waStatus === 'disconnected' ? (
                 <span className="text-[#c85a4a] text-sm font-bold">Bridge Offline</span>
               ) : waStatus === 'logged_out' ? (
                 <span className="text-[#8c8266] text-sm font-bold">Session Ended</span>
               ) : (
                 <span className="text-[#e8b040] text-sm font-bold animate-pulse">Initializing...</span>
               )}
            </div>
            {waStatus === 'disconnected' ? (
              <button onClick={handleStartDaemon} className="w-full bg-[#8aac5a] hover:bg-[#72924a] text-[#100e0a] font-bold py-3 rounded-xl transition-colors">
                Start WhatsApp Bridge
              </button>
            ) : waStatus === 'logged_out' ? (
              <button onClick={handleReconnect} className="w-full bg-[#e8b040] hover:bg-[#c89838] text-[#100e0a] font-bold py-3 rounded-xl transition-colors">
                Generate New QR Code
              </button>
            ) : (
              <p className="text-[#6a5c40] text-xs text-center">Starting Baileys socket...</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MissionControl;



function CRMView() {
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
function MemoryView() {
  const [memories, setMemories] = useState<any[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<{filename: string, content: string} | null>(null);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  
  useEffect(() => {
    fetch('/api/memory').then(res => res.json()).then(data => setMemories(data));
  }, []);

  const openDocument = async (filename: string) => {
    setIsLoadingDoc(true);
    try {
      const res = await fetch(`/api/memory?file=${encodeURIComponent(filename)}`);
      const data = await res.json();
      setSelectedDoc({ filename, content: data.content });
    } catch (e) {
      console.error(e);
    }
    setIsLoadingDoc(false);
  };

  return (
    <div className="text-[#e0d8c4] flex flex-col h-full overflow-hidden">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-[#e8b040] mb-2">System Memory (RAG)</h2>
          <p className="text-[#c4b894]">Knowledge base documents for agents to reference autonomously.</p>
        </div>
        <button className="bg-[#e8b040] hover:bg-[#c89838] text-[#100e0a] font-bold py-2 px-6 rounded-md transition-colors flex items-center space-x-2 shadow-lg">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          <span>Upload Document</span>
        </button>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-8">
        {memories.map(mem => (
          <div key={mem.id} onClick={() => openDocument(mem.filename)} className="bg-[#1c1814] border border-[#2c241c] rounded-xl p-6 hover:border-[#e8b040]/50 transition-colors cursor-pointer group shadow-md flex flex-col relative overflow-hidden">
            {isLoadingDoc && <div className="absolute inset-0 bg-[#1c1814]/80 flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#e8b040] border-t-transparent rounded-full animate-spin"></div></div>}
            <div className="flex justify-between items-start mb-4">
              <div className="bg-[#241c14] p-3 rounded-lg group-hover:bg-[#e8b040]/10 transition-colors">
                <svg className="w-8 h-8 text-[#e8b040]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              </div>
              <span className="text-xs font-mono text-[#8a7c64] bg-[#241c14] px-2 py-1 rounded">{(mem.size / 1024).toFixed(1)} KB</span>
            </div>
            <h3 className="font-bold text-[#e0d8c4] mb-2 text-lg truncate" title={mem.filename}>{mem.filename}</h3>
            <div className="mt-auto pt-4 border-t border-[#2c241c] flex justify-between items-center text-xs text-[#8a7c64]">
              <span>Active in Brain</span>
              <span>{new Date(mem.date).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
        {memories.length === 0 && (
          <div className="col-span-full py-12 text-center text-[#8a7c64] border-2 border-dashed border-[#2c241c] rounded-xl">
            No documents in memory yet. Upload your first PRD or knowledge base.
          </div>
        )}
      </div>

      {/* Document Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8">
          <div className="bg-[#1c1814] border border-[#2c241c] rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-[#2c241c] bg-[#14100c] rounded-t-xl">
              <div className="flex items-center space-x-3">
                <svg className="w-6 h-6 text-[#e8b040]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <h3 className="text-xl font-bold text-[#e0d8c4]">{selectedDoc.filename}</h3>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="text-[#8a7c64] hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-8 overflow-y-auto bg-[#0c0a08] flex-1 font-mono text-sm leading-relaxed text-[#c4b894] whitespace-pre-wrap">
              {selectedDoc.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}










