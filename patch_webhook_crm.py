with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

crm_log = """
    console.log(`[Webhook] Triage YES: Quote request detected. Waking up Ava...`);

    // LOG TO CRM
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
    }
"""

content = content.replace("    console.log(`[Webhook] Triage YES: Quote request detected. Waking up Ava...`);", crm_log)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
