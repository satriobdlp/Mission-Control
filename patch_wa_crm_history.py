with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

crm_log_old = """    // LOG TO CRM
    try {
      await fetch('http://localhost:3000/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: pushName,
          phone: remoteJid.split('@')[0],
          topic: 'Mission Control Quotation',
          status: 'New'
        })
      });
      console.log('[Webhook] Lead successfully logged to CRM.');
    } catch (e) {
      console.error('[Webhook] Failed to log lead to CRM', e);
    }"""

content = content.replace(crm_log_old, "")

crm_log_new = """
    console.log(`[Webhook] Ava drafted response: ${replyText}`);

    // LOG TO CRM
    try {
      let phoneNumber = remoteJid.split('@')[0];
      // Try to parse out the LID if possible, though Baileys natively provides lid in modern multi-device
      if (phoneNumber.includes(':')) phoneNumber = phoneNumber.split(':')[0];
      
      await fetch('http://localhost:3000/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: pushName,
          phone: phoneNumber,
          topic: 'Mission Control Quotation',
          status: 'New',
          userMessage: safeText,
          agentReply: replyText
        })
      });
      console.log('[Webhook] Lead successfully logged to CRM with chat history.');
    } catch (e) {
      console.error('[Webhook] Failed to log lead to CRM', e);
    }
"""

content = content.replace("    console.log(`[Webhook] Ava drafted response: ${replyText}`);", crm_log_new)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
