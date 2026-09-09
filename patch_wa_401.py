with open('src/whatsapp-daemon.js', 'r') as f:
    content = f.read()

old_close = """        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('connection closed due to ', lastDisconnect.error, ', reconnecting ', shouldReconnect);
            
            if (shouldReconnect) {
                connectToWhatsApp();
            }
        }"""

new_close = """        if (connection === 'close') {
            const statusCode = (lastDisconnect.error)?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            console.log('connection closed due to ', lastDisconnect.error, ', reconnecting ', shouldReconnect);
            
            if (shouldReconnect) {
                connectToWhatsApp();
            } else if (statusCode === 401 || statusCode === DisconnectReason.loggedOut) {
                // If logged out from phone or 401 Unauthorized, we must clear the old credentials
                const fs = require('fs');
                try {
                    fs.rmSync('baileys_auth_info', { recursive: true, force: true });
                    console.log('Cleared revoked credentials.');
                } catch (e) {
                    console.error('Failed to clear credentials', e);
                }
                connectionStatus = 'logged_out';
                currentQR = null;
            }
        }"""

content = content.replace(old_close, new_close)

with open('src/whatsapp-daemon.js', 'w') as f:
    f.write(content)
