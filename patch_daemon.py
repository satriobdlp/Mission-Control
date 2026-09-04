with open('src/whatsapp-daemon.js', 'r') as f:
    content = f.read()

upsert_orig = """    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        console.log('Received message from:', msg.key.remoteJid);
        
        // Safety lock: ONLY log the message, DO NOT reply yet.
        // We will pass this to the Mission Control backend later.
        console.log('Message content:', msg.message.conversation || msg.message.extendedTextMessage?.text);
        
        // TODO: Send to Next.js webhook
    });"""

upsert_new = """    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const remoteJid = msg.key.remoteJid;
        // Ignore status updates
        if (remoteJid === 'status@broadcast') return;

        const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
        if (!text) return;

        console.log(`\n[WhatsApp] Received message from ${remoteJid}: ${text}`);
        
        try {
            // Forward to Next.js webhook
            fetch('http://localhost:3000/api/whatsapp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ remoteJid, text, pushName: msg.pushName })
            }).catch(e => console.error('[WhatsApp] Failed to reach Next.js webhook:', e.message));
        } catch (e) {}
    });"""

content = content.replace(upsert_orig, upsert_new)

send_api = """app.post('/api/wa/send', async (req, res) => {
    const { jid, text } = req.body;
    if (socket && jid && text) {
        try {
            await socket.sendMessage(jid, { text });
            res.json({ success: true });
        } catch (error) {
            console.error('Failed to send message:', error);
            res.status(500).json({ error: 'Failed to send' });
        }
    } else {
        res.status(400).json({ error: 'No active connection or missing fields' });
    }
});
"""

content = content.replace("app.post('/api/wa/logout'", send_api + "\napp.post('/api/wa/logout'")

with open('src/whatsapp-daemon.js', 'w') as f:
    f.write(content)
