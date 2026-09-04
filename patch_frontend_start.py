with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

handle_start = """  const handleStartDaemon = async () => {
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
  };"""

# Insert handleStartDaemon before return (
if "handleStartDaemon" not in content:
    idx = content.find("  return (\n    <div className=\"flex-1 flex flex-col items-center justify-center p-8 bg-[#0c0a08]")
    content = content[:idx] + handle_start + "\n\n" + content[idx:]

ui_old = """          <div className="flex flex-col items-center w-full">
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
          </div>"""

content = content.replace(ui_old, ui_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
