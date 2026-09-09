import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_hook = """  const AgentsConfigView = () => {
    const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
    const [availableProviders, setAvailableProviders] = useState<{id: string, name: string}[]>([]);
    const [statusMsg, setStatusMsg] = useState('');"""

new_hook = """  const AgentsConfigView = () => {
    const [agentsConfig, setAgentsConfig] = useState<Record<string, { provider: string, model: string }>>({});
    const [availableProviders, setAvailableProviders] = useState<{id: string, name: string}[]>([]);
    const [statusMsg, setStatusMsg] = useState('');

    useEffect(() => {
      fetch('/api/settings').then(res => res.json()).then(data => {
        if (data.agentsConfig) setAgentsConfig(data.agentsConfig);
        
        // Populate available providers based on active API keys
        const providers = [{ id: 'gemini', name: 'Antigravity OAuth (Gemini)' }];
        if (data.apiKeys) {
          data.apiKeys.forEach((key: any) => {
            if (key.provider === 'gemini') providers.push({ id: 'gemini_studio', name: 'Google AI Studio API' });
            if (key.provider === 'anthropic') providers.push({ id: 'anthropic', name: 'Anthropic API' });
            if (key.provider === 'openai') providers.push({ id: 'openai', name: 'OpenAI API' });
          });
        }
        setAvailableProviders(providers);
      });
    }, []);"""

content = content.replace(old_hook, new_hook)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
