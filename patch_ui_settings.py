import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add state for settings modal
insert_state = "  const [activeModal, setActiveModal] = useState<'leads' | 'memory' | null>(null);"
new_state = """  const [activeModal, setActiveModal] = useState<'leads' | 'memory' | 'settings' | null>(null);
  const [newPassword, setNewPassword] = useState('');"""
content = content.replace(insert_state, new_state)

# 2. Update the Settings icon click handler
insert_icon = """              <button className="hover:text-[#e0d8c4]" title="Settings">
                  <svg className="w-5 h-5" """
new_icon = """              <button onClick={() => setActiveModal('settings')} className="hover:text-[#e0d8c4]" title="Settings">
                  <svg className="w-5 h-5" """
content = content.replace(insert_icon, new_icon)

# 3. Add the Settings Modal UI next to the other modals
insert_modal = "      {/* CRM Leads Modal */}"
new_modal = """      {/* Settings Modal */}
      {activeModal === 'settings' && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-8 backdrop-blur-sm">
          <div className="bg-[#121110] border border-[#2a2620] w-full max-w-md p-6 relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-[#8a7c60] hover:text-[#e0d8c4]">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h2 className="text-[#e8b040] text-xl font-bold mb-6 font-mono tracking-wider">SYSTEM SETTINGS</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[#8a7c60] text-sm font-mono mb-2">Change Master Password</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0a0908] border border-[#2a2620] p-3 text-[#e0d8c4] focus:outline-none focus:border-[#e8b040] font-mono"
                  placeholder="Enter new password..."
                />
              </div>
              <button 
                onClick={async () => {
                  if(!newPassword) return;
                  await fetch('/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ masterPassword: newPassword })
                  });
                  setNewPassword('');
                  alert('Master password updated successfully! Keep it safe.');
                  setActiveModal(null);
                }}
                className="w-full bg-[#e8b040] hover:bg-[#ffc857] text-[#0a0908] font-bold py-3 px-4 font-mono transition-colors"
              >
                SAVE CHANGES
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRM Leads Modal */}"""
content = content.replace(insert_modal, new_modal)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
