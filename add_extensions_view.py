import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

extensions_view = """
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
               ) : (
                 <span className="text-[#e8b040] text-sm font-bold animate-pulse">Initializing...</span>
               )}
            </div>
            <p className="text-[#6a5c40] text-xs text-center">{waStatus === 'disconnected' ? 'Ensure the WhatsApp Bridge daemon is running.' : 'Starting Baileys socket...'}</p>
          </div>
        )}
      </div>
    </div>
  );
};
"""

content = content.replace("export default MissionControl;", f"{extensions_view}\nexport default MissionControl;")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
