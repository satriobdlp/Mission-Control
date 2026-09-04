with open('src/whatsapp-daemon.js', 'r') as f:
    content = f.read()

# Add a reconnect endpoint
reconnect_api = """
app.post('/api/wa/reconnect', (req, res) => {
    if (connectionStatus === 'logged_out' || connectionStatus === 'disconnected') {
        connectionStatus = 'connecting';
        connectToWhatsApp();
        res.json({ success: true, message: 'Reconnecting' });
    } else {
        res.status(400).json({ error: 'Already connected or connecting' });
    }
});
"""

if "/api/wa/reconnect" not in content:
    content = content.replace("app.post('/api/wa/logout', async (req, res) => {", reconnect_api + "\napp.post('/api/wa/logout', async (req, res) => {")
    with open('src/whatsapp-daemon.js', 'w') as f:
        f.write(content)
