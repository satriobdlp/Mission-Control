import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_dep = """      return () => {
        // Cancel any pending animation frames
        cancelAnimationFrame(frameIdRef.current);
      };
    }, []);"""

new_dep = """      return () => {
        // Cancel any pending animation frames
        cancelAnimationFrame(frameIdRef.current);
      };
    }, [activeTeam]);"""

content = content.replace(old_dep, new_dep)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
