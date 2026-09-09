import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

find_str = """const SettingsView = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [statusMsg, setStatusMsg] = useState('');"""

replace_str = """const SettingsView = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [statusMsg, setStatusMsg] = useState('');
    const [apiKeys, setApiKeys] = useState<any[]>([]);
    const [newApiKey, setNewApiKey] = useState('');
    const [newApiLabel, setNewApiLabel] = useState('');

    useEffect(() => {
      fetch('/api/settings').then(res => res.json()).then(data => {
        if (data.apiKeys) setApiKeys(data.apiKeys);
      });
    }, []);

    const addApiKey = () => {
      if (!newApiKey) return;
      const keyObj = {
        id: Date.now().toString(),
        label: newApiLabel || `Key ${apiKeys.length + 1}`,
        key: newApiKey,
        isActive: apiKeys.length === 0
      };
      setApiKeys([...apiKeys, keyObj]);
      setNewApiKey('');
      setNewApiLabel('');
    };

    const removeApiKey = (id: string) => {
      setApiKeys(apiKeys.filter(k => k.id !== id));
    };

    const setActiveApiKey = (id: string) => {
      setApiKeys(apiKeys.map(k => ({ ...k, isActive: k.id === id })));
    };"""

content = content.replace(find_str, replace_str)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
