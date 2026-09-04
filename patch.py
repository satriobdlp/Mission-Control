with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Add directTarget state
content = content.replace(
    "const OfficeView = ({",
    "const OfficeView = ({\n  const [directTarget, setDirectTarget] = useState<string>('Leo');\n  const [activeTabCat, setActiveTabCat] = useState<'Teams'|'Agents'>('Teams');"
)
# WAIT! That is syntax error because const OfficeView = ({ is the start of props, state must be inside the body }) => {

