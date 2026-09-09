with open('src/lib/agentExecutor.ts', 'r') as f:
    content = f.read()

insert = """      // Parse delegates
      const delegates: { to: string, task: string }[] = [];"""

new_code = """      // Parse task board movements
      if (cleanResult.includes('[REVIEW]') && taskId && setTasks) {
        setTasks((prevTasks: any) => prevTasks.map((t: any) => t.id === taskId ? { ...t, status: 'review' } : t));
        cleanResult = cleanResult.replace(/\\[REVIEW\\]/g, '').trim();
      }

      // Parse delegates
      const delegates: { to: string, task: string }[] = [];"""

content = content.replace(insert, new_code)

with open('src/lib/agentExecutor.ts', 'w') as f:
    f.write(content)
