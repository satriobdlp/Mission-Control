const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const express = require('express');
const cors = require('cors');
const qrcode = require('qrcode');
const pino = require('pino');

const app = express();
app.use(cors());
app.use(express.json());

let currentQR = null;
let connectionStatus = 'connecting';
let socket = null;

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('baileys_auth_info');
    
    // We use a silent logger to prevent massive terminal spam
    const { Browsers } = require('@whiskeysockets/baileys');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        browser: Browsers.ubuntu('Chrome')
    });

    socket = sock;

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log('QR Code generated. Waiting to be scanned...');
            // Generate Data URL for frontend
            currentQR = await qrcode.toDataURL(qr);
            connectionStatus = 'qr_ready';
        }

        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('connection closed due to ', lastDisconnect.error, ', reconnecting ', shouldReconnect);
            
            if (shouldReconnect) {
                connectToWhatsApp();
            } else {
                connectionStatus = 'logged_out';
                currentQR = null;
            }
        } else if (connection === 'open') {
            console.log('WhatsApp Web connection opened!');
            connectionStatus = 'connected';
            currentQR = null;
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const remoteJid = msg.key.remoteJid;
        // Ignore status updates
        if (remoteJid === 'status@broadcast') return;

        const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
        if (!text) return;

        console.log(`
[WhatsApp] Received message from ${remoteJid}: ${text}`);
        
        try {
            // Forward to Next.js webhook
            fetch('http://localhost:3000/api/whatsapp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ remoteJid, text, pushName: msg.pushName })
            }).catch(e => console.error('[WhatsApp] Failed to reach Next.js webhook:', e.message));
        } catch (e) {}
    });
}

// Simple API for Next.js frontend to poll
app.get('/api/wa/status', (req, res) => {
    res.json({
        status: connectionStatus,
        qr: currentQR
    });
});

app.post('/api/wa/send', async (req, res) => {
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


app.post('/api/wa/reconnect', (req, res) => {
    if (connectionStatus === 'logged_out' || connectionStatus === 'disconnected') {
        connectionStatus = 'connecting';
        connectToWhatsApp();
        res.json({ success: true, message: 'Reconnecting' });
    } else {
        res.status(400).json({ error: 'Already connected or connecting' });
    }
});

app.post('/api/wa/logout', async (req, res) => {
    if (socket) {
        await socket.logout();
        connectionStatus = 'logged_out';
        currentQR = null;
        res.json({ success: true });
    } else {
        res.status(400).json({ error: 'No active connection' });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`WhatsApp Bridge Server running on http://localhost:${PORT}`);
    connectToWhatsApp();
});
