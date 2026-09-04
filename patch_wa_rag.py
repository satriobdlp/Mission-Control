with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

memory_injection = """
    // FETCH RAG MEMORY
    let ragContext = "";
    const memoryDir = path.join(process.cwd(), 'data', 'memory');
    if (fs.existsSync(memoryDir)) {
      const files = fs.readdirSync(memoryDir);
      for (const file of files) {
        if (file.endsWith('.md') || file.endsWith('.txt')) {
          ragContext += `\n--- Document: ${file} ---\n`;
          ragContext += fs.readFileSync(path.join(memoryDir, file), 'utf8');
        }
      }
    }

    // Wake up Ava using /api/execute
"""

content = content.replace("    // Wake up Ava using /api/execute\n", memory_injection)

ava_prompt_old = "systemPrompt: `You are Ava, Communications Manager. You handle WhatsApp inquiries about Mission Control (an agentic AI workspace). If they speak Indonesian, reply in Indonesian. Keep it concise.`"
ava_prompt_new = "systemPrompt: `You are Ava, Communications Manager. You handle WhatsApp inquiries about Mission Control. Use the provided Knowledge Base strictly to answer questions. If they speak Indonesian, reply in Indonesian. Keep it concise.\\n\\nKNOWLEDGE BASE:\\n${ragContext}`"
content = content.replace(ava_prompt_old, ava_prompt_new)


with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
