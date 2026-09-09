import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Remove the misplaced function
misplaced_func = """
    const saveConnectionsToBackend = async (keys: any) => {
      try {
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKeys: keys })
        });
      } catch (err) {
        console.error('Failed to save connections');
      }
    };
"""
content = content.replace(misplaced_func, "")

# 2. Add it directly inside SettingsView
settings_view_start = "const SettingsView = ({ activeTab }: { activeTab: 'password' | 'apikeys' }) => {"

# We can safely put it right after the states in SettingsView
find_states = """const [keyStatus, setKeyStatus] = useState<Record<string, 'valid' | 'invalid'>>({});
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [editKey, setEditKey] = useState('');"""

content = content.replace(find_states, find_states + misplaced_func)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
