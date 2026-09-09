with open('src/whatsapp-daemon.js', 'r') as f:
    content = f.read()

old_make = """    const { Browsers } = require('@whiskeysockets/baileys');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        browser: ['Mission Control', 'Chrome', '1.0.0']
    });"""

new_make = """    const { Browsers } = require('@whiskeysockets/baileys');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        browser: Browsers.macOS('Desktop')
    });"""

content = content.replace(old_make, new_make)

with open('src/whatsapp-daemon.js', 'w') as f:
    f.write(content)
