import re

with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

# Find the start of the message processing
insert_point = """  try {
    const { message, senderId, senderName } = req.body;
"""

new_insert = """  try {
    const { message, senderId, senderName } = req.body;

    // CHECK TOGGLES BEFORE ANYTHING ELSE
    const togglesFile = path.join(process.cwd(), 'data', 'toggles.json');
    if (fs.existsSync(togglesFile)) {
      try {
        const toggles = JSON.parse(fs.readFileSync(togglesFile, 'utf8'));
        if (toggles[senderId] === false) {
          console.log(`[Webhook] Bot is manually paused for ${senderName}. Ignoring message.`);
          return res.status(200).json({ success: true, message: 'Bot paused for this user' });
        }
      } catch (e) {
        console.error("Error reading toggles:", e);
      }
    }
"""

content = content.replace(insert_point, new_insert)
with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
