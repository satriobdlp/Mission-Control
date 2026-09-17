import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_scroll = """  useEffect(() => {
    if (!chatContainerRef.current) return;
    const { scrollHeight, scrollTop, clientHeight } = chatContainerRef.current;
    if (scrollHeight - scrollTop <= clientHeight + 150) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatExpanded]);"""

new_scroll = """  useEffect(() => {
    if (!chatContainerRef.current) return;
    // Unconditionally scroll to bottom on new messages to fix the height calculation bug
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatExpanded]);"""

content = content.replace(old_scroll, new_scroll)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
