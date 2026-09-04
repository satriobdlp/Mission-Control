with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

handle_logout = """  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3001/api/wa/logout', { method: 'POST' });
      setWaStatus('logged_out');
      setQrCode(null);
    } catch (e) {
      console.error(e);
    }
  };"""

handle_reconnect = """  const handleReconnect = async () => {
    try {
      setWaStatus('connecting');
      await fetch('http://localhost:3001/api/wa/reconnect', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  };"""

if "handleReconnect" not in content:
    content = content.replace(handle_logout, handle_logout + "\n\n" + handle_reconnect)

ui_old = """          <div className="flex flex-col items-center w-full">
            <div className="w-48 h-48 border-2 border-dashed border-[#2c2618] rounded-xl flex items-center justify-center mb-6 bg-[#0c0a08]">
               {waStatus === 'disconnected' ? (
                 <span className="text-[#c85a4a] text-sm font-bold">Bridge Offline</span>
               ) : (
                 <span className="text-[#e8b040] text-sm font-bold animate-pulse">Initializing...</span>
               )}
            </div>
            <p className="text-[#6a5c40] text-xs text-center">{waStatus === 'disconnected' ? 'Ensure the WhatsApp Bridge daemon is running.' : 'Starting Baileys socket...'}</p>
          </div>"""

ui_new = """          <div className="flex flex-col items-center w-full">
            <div className="w-48 h-48 border-2 border-dashed border-[#2c2618] rounded-xl flex items-center justify-center mb-6 bg-[#0c0a08]">
               {waStatus === 'disconnected' ? (
                 <span className="text-[#c85a4a] text-sm font-bold">Bridge Offline</span>
               ) : waStatus === 'logged_out' ? (
                 <span className="text-[#8c8266] text-sm font-bold">Session Ended</span>
               ) : (
                 <span className="text-[#e8b040] text-sm font-bold animate-pulse">Initializing...</span>
               )}
            </div>
            {waStatus === 'logged_out' ? (
              <button onClick={handleReconnect} className="w-full bg-[#e8b040] hover:bg-[#c89838] text-[#100e0a] font-bold py-3 rounded-xl transition-colors">
                Generate New QR Code
              </button>
            ) : (
              <p className="text-[#6a5c40] text-xs text-center">{waStatus === 'disconnected' ? 'Ensure the WhatsApp Bridge daemon is running.' : 'Starting Baileys socket...'}</p>
            )}
          </div>"""

content = content.replace(ui_old, ui_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
