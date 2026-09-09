with open('C:\\Users\\digic\\.gemini\\antigravity\\brain\\04bd7424-7dd1-4423-9d0a-5e8c04ed6870\\task.md', 'r') as f:
    content = f.read()

new_tasks = """
## Tomorrow's Roadmap (Phase 5)

- `[ ]` **Interactive Office Visuals (Agent Sprites)**
  - `[ ]` Design or source a 2D/Isometric office layout.
  - `[ ]` Implement sprite animations for Ava (Idle, Walking, Sitting, Typing).
  - `[ ]` Wire the WhatsApp webhook state to the frontend (via WebSockets or polling) so when Ava is drafting a reply, her sprite physically walks to a desk, sits down, and types.
- `[ ]` **Dynamic Settings Menu**
  - `[ ]` Build a `SettingsView` component in the frontend sidebar.
  - `[ ]` Create a secure local database file (e.g., `data/config.json`) to store the hashed password and system preferences.
  - `[ ]` Refactor `login.ts` and `middleware.ts` to read the password dynamically from the config file instead of hardcoded strings.
  - `[ ]` Add a UI form to update the password securely from the dashboard.
"""

content = content + "\n" + new_tasks

with open('C:\\Users\\digic\\.gemini\\antigravity\\brain\\04bd7424-7dd1-4423-9d0a-5e8c04ed6870\\task.md', 'w') as f:
    f.write(content)
