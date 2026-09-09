import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_scroll = """    useEffect(() => {
      if (!chatContainerRef.current) return;
      const { scrollHeight, scrollTop, clientHeight } = chatContainerRef.current;
      if (scrollHeight - scrollTop <= clientHeight + 150) {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }, [messages, isChatExpanded]);"""

new_scroll = """    useEffect(() => {
      // Always aggressively auto-scroll to the bottom when messages change
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, [messages, isChatExpanded]);"""

content = content.replace(old_scroll, new_scroll)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
