import re

with open('src/pages/api/settings.ts', 'r') as f:
    content = f.read()

# 1. Update GET to return agentsConfig
old_get = """    return res.status(200).json({ 
      whatsappSecret: config.whatsappSecret,
      apiKeys: maskedKeys
    });"""

new_get = """    return res.status(200).json({ 
      whatsappSecret: config.whatsappSecret,
      apiKeys: maskedKeys,
      agentsConfig: config.agentsConfig || {}
    });"""
content = content.replace(old_get, new_get)

# 2. Update POST to accept agentsConfig
old_post = """  if (req.method === 'POST') {
    const { currentPassword, newPassword, whatsappSecret, apiKeys } = req.body;
    const config = getConfig();"""

new_post = """  if (req.method === 'POST') {
    const { currentPassword, newPassword, whatsappSecret, apiKeys, agentsConfig } = req.body;
    const config = getConfig();
    if (agentsConfig !== undefined) config.agentsConfig = agentsConfig;"""
content = content.replace(old_post, new_post)

with open('src/pages/api/settings.ts', 'w') as f:
    f.write(content)
