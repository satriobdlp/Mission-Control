with open('src/whatsapp-daemon.js', 'r') as f:
    content = f.read()

presence_api = """
app.post('/api/wa/presence', async (req, res) => {
    const { jid, state } = req.body;
    if (socket && jid && state) {
        try {
            await socket.sendPresenceUpdate(state, jid);
            res.json({ success: true });
        } catch (error) {
            console.error('Failed to update presence:', error);
            res.status(500).json({ error: 'Failed to update presence' });
        }
    } else {
        res.status(400).json({ error: 'No active connection or missing fields' });
    }
});
"""

if "/api/wa/presence" not in content:
    content = content.replace("app.post('/api/wa/logout'", presence_api + "\napp.post('/api/wa/logout'")
    with open('src/whatsapp-daemon.js', 'w') as f:
        f.write(content)
