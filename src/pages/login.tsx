import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    if (res.ok) {
      router.push('/');
    } else {
      setError(true);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center bg-[#0c0a08] relative"
      style={{
        backgroundImage: `linear-gradient(rgba(44, 38, 24, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(44, 38, 24, 0.2) 1px, transparent 1px)`,
        backgroundSize: '40px 40px'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c0a08]/50 to-[#0c0a08]"></div>
      
      <div className="z-10 w-full max-w-md p-8 flex flex-col items-center">
        <h1 className="text-4xl font-black text-[#e8b040] tracking-tighter mb-2 font-mono">MISSION CONTROL</h1>
        <p className="text-[#8c8266] text-sm font-mono mb-10 tracking-widest uppercase">Agentic Workspace Authentication</p>
        
        <div className="bg-[#121214] border border-[#2c2618] rounded-xl w-full p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="flex flex-col space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#e0d8c4] uppercase tracking-wider mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(false); }}
                placeholder="Enter password"
                className={`w-full bg-[#0c0a08] border ${error ? 'border-red-500/50' : 'border-[#2c2618]'} rounded-lg p-3 text-[#e0d8c4] focus:outline-none focus:border-[#e8b040] transition-colors`}
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-[#e8b040] hover:bg-[#c89838] text-[#100e0a] font-bold py-3 rounded-lg transition-colors mt-4"
            >
              Login
            </button>
            
            <p className="text-center text-[#6a5c40] text-xs font-mono pt-4">
              Default password is <span className="text-[#e8b040]">missioncontrol</span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
