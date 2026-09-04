# Product Requirements Document: Mission Control

## 1. Product Overview
**Mission Control** is an advanced, autonomous Agentic AI workspace. Unlike traditional chatbots that require constant prompting, Mission Control operates as a virtual office where a team of specialized AI agents work collaboratively to execute complex workflows, manage software development, and handle external communications autonomously. 

## 2. Target Audience
- Founders and solopreneurs who need to scale their output without hiring a massive human team.
- Product teams looking to automate project management, coding, and design tasks.
- Businesses needing an intelligent, autonomous customer support and lead generation pipeline on platforms like WhatsApp.

## 3. Core Features

### 3.1. The Agentic Office (Internal Operations)
- **Kanban Task Management:** A central dashboard where users can submit tasks.
- **Autonomous Delegation:** A Team Leader agent (Leo) parses high-level user goals and autonomously breaks them down into sub-tasks, delegating them to the appropriate specialized agents (e.g., Coder, Designer).
- **Live Activity Tracking:** Real-time visibility into what each agent is thinking and doing.
- **Agent Sandbox:** Strict behavioral and capability constraints defined via `AGENTS.md` (skills) and `SOUL.md` (personality/boundaries) files to ensure agents do not hallucinate or overstep their roles.

### 3.2. Communications Bridge (External Operations)
- **WhatsApp Multi-Device Integration:** A built-in daemon powered by Baileys that links Mission Control directly to a WhatsApp number via QR code, completely independent of the official WhatsApp Business API.
- **Silent Triage Layer:** An ultra-fast, invisible AI classification layer that reads incoming WhatsApp messages and determines the sender's intent (e.g., General Question, Quote Request, Human Handoff) without interrupting personal chats.
- **Human-Like Engagement:** When the AI engages, it calculates a dynamic "typing delay" based on the character length of the response and triggers a native WhatsApp "Typing..." indicator before sending, ensuring a natural user experience.

### 3.3. Internal CRM Pipeline
- **Automated Lead Capture:** Any incoming external message that passes the Triage layer is automatically parsed and logged into an internal CRM database.
- **Status Tracking:** Leads are automatically color-coded and tagged by intent (`Prospect`, `Leads`, or `Human Handoff`).
- **Chat History Expansion:** Clicking on a lead in the CRM reveals the full context of the interaction, including the exact user message and the drafted agent reply.

## 4. Agent Roster & Divisions

### Division A: Engineering (Internal)
* **Leo (Team Leader):** Orchestrates workflows, breaks down tasks, and delegates to the team.
* **Alex (Coder):** Handles backend and frontend software development.
* **Mia (Designer):** Handles UI/UX, wireframes, and CSS/styling.
* **Sam (Product Manager):** Manages requirements, QA, and documentation.

### Division B: Communications (External)
* **Ava (Communications Manager):** The frontline responder for external WhatsApp inquiries. Drafts professional quotations, answers product questions, and manages client relations in multiple languages (natively supports English and Bahasa Indonesia).
* **Kai (Tech Support):** Evaluates incoming bug reports or technical queries.
* **Nora (Partnerships/CRM):** Logs contacts, sets up schedules, and manages the CRM pipeline.

## 5. Technical Architecture
- **Frontend:** Next.js (React), Tailwind CSS.
- **Backend:** Node.js, Express, Next.js API Routes.
- **AI Engine:** Google Gemini (2.5 Flash / Pro) integrated via the Antigravity (`agy`) CLI backend (`/api/execute`) for robust, quote-safe prompt execution.
- **WhatsApp Daemon:** `@whiskeysockets/baileys` running as a persistent background Node process on port 3001 to prevent Next.js stateless teardowns.
- **Database:** Lightweight local JSON/SQLite storage for rapid read/writes without external dependencies.

## 6. Future Roadmap
- **Memory (RAG) System:** A dedicated interface to upload documents (like this PRD), allowing agents like Ava to dynamically search and read facts before generating responses to external clients.
- **Calendar Integrations:** Allowing Nora to autonomously book meetings based on WhatsApp conversations.
- **Interactive Kanban:** Drag-and-drop UI for human intervention in the task pipeline.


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
