with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

history_injection = """
    // FETCH CHAT HISTORY FROM CRM
    let chatHistory = "";
    const crmFile = path.join(process.cwd(), 'data', 'leads.json');
    let phoneNumber = remoteJid.split('@')[0];
    if (phoneNumber.includes(':')) phoneNumber = phoneNumber.split(':')[0];

    if (fs.existsSync(crmFile)) {
      try {
        const leads = JSON.parse(fs.readFileSync(crmFile, 'utf8'));
        const userLeads = leads.filter((l: any) => l.phone === phoneNumber);
        if (userLeads.length > 0) {
          chatHistory = "PREVIOUS CONVERSATION HISTORY:\\n";
          // Get last 5 interactions to avoid token limits
          const recent = userLeads.slice(-5);
          for (const interaction of recent) {
            if (interaction.userMessage) chatHistory += `Client: "${interaction.userMessage}"\\n`;
            if (interaction.agentReply) chatHistory += `Ava: "${interaction.agentReply}"\\n`;
          }
          chatHistory += "\\n";
        }
      } catch (e) {
        console.error('Failed to read chat history', e);
      }
    }

    // Wake up Ava using /api/execute
    const replyTask = `You are talking directly to a potential client on WhatsApp. Their name is ${pushName || 'Client'}. They just asked about Mission Control. Provide a brief, professional, and friendly response. If they asked for a quote, give pricing. If they asked a general question, explain what it is. If they want a human, say you'll connect them. Do not use XML tags or markdown headers. Keep it concise.\n\n${chatHistory}CURRENT CLIENT MESSAGE: "${safeText}"`;
"""

# Replace the Wake up Ava section
content = content.replace("    // Wake up Ava using /api/execute\n    const replyTask = `You are talking directly to a potential client on WhatsApp. Their name is ${pushName || 'Client'}. They just asked about Mission Control. Provide a brief, professional, and friendly response. If they asked for a quote, give pricing. If they asked a general question, explain what it is. If they want a human, say you'll connect them. Do not use XML tags or markdown headers. Keep it concise.\\n\\nClient's message: \"${safeText}\"`;", history_injection)


with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
