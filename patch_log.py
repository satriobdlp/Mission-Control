import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

insert = """      child.on('close', (code) => {
        if (code !== 0) {
          console.error(`agy process exited with code ${code}`);
          console.error(errorOutput);
          resolve(res.status(500).json({ success: false, error: errorOutput }));
          return;
        }

        console.log(`[RAW AGENT OUTPUT - ${agentName}]:\n${output}\n-------------------------`);
"""

content = content.replace("""      child.on('close', (code) => {
        if (code !== 0) {
          console.error(`agy process exited with code ${code}`);
          console.error(errorOutput);
          resolve(res.status(500).json({ success: false, error: errorOutput }));
          return;
        }""", insert)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
