import re

with open('src/pages/api/settings.ts', 'r') as f:
    content = f.read()

# Add agentsConfig to POST handler
old_post = """      if (payload.apiKeys !== undefined) config.apiKeys = payload.apiKeys;
      if (payload.masterPassword !== undefined) config.masterPassword = payload.masterPassword;"""
new_post = """      if (payload.apiKeys !== undefined) config.apiKeys = payload.apiKeys;
      if (payload.masterPassword !== undefined) config.masterPassword = payload.masterPassword;
      if (payload.agentsConfig !== undefined) config.agentsConfig = payload.agentsConfig;"""
content = content.replace(old_post, new_post)

# Ensure GET handler returns agentsConfig
# Actually GET already returns the whole config but it masks the API keys.
old_get = """      const safeConfig = {
        hasMasterPassword: !!config.masterPassword,
        apiKeys: safeKeys
      };"""
new_get = """      const safeConfig = {
        hasMasterPassword: !!config.masterPassword,
        apiKeys: safeKeys,
        agentsConfig: config.agentsConfig || {}
      };"""
content = content.replace(old_get, new_get)

with open('src/pages/api/settings.ts', 'w') as f:
    f.write(content)
