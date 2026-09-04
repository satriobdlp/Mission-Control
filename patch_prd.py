with open('data/memory/Mission_Control_PRD.md', 'r') as f:
    content = f.read()

pricing_and_reqs = """
## 7. Pricing Tiers
- **Starter (Free):** Basic Agentic Office, 1 AI Agent (Leo), Task Management, Local Memory.
- **Pro ($49/month):** Full Agent Roster (Engineering & Comms), WhatsApp Bridge Integration, CRM Pipeline, and Advanced RAG Memory.
- **Enterprise (Custom):** Dedicated LLM fine-tuning, unlimited agents, priority support, and custom integrations (Salesforce, HubSpot).

## 8. System Requirements
- **OS:** Windows 10+, macOS 12+, or Linux.
- **Runtime:** Node.js v18.0 or higher.
- **Dependencies:** `@whiskeysockets/baileys` for WhatsApp.
- **API Keys:** Google Gemini API Key (Pro or Flash model access).
- **Client:** Active WhatsApp account (for linking to the Communications Bridge via QR code).
"""

if "## 7. Pricing Tiers" not in content:
    content = content + "\n" + pricing_and_reqs
    with open('data/memory/Mission_Control_PRD.md', 'w') as f:
        f.write(content)
