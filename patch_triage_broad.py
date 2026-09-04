with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

old_triage = """    const triagePrompt = `You are a strict routing evaluator. Does this message ask about 'Mission Control' (either pricing, general info, or asking for a human)? 
If NO, output exactly: NO
If YES, output YES followed by a pipe '|' and one of these statuses: 'Leads' (asking for price/quote), 'Handoff to human' (asking for a person), or 'Prospect' (general questions). 
Example output: YES|Leads
Message: "${safeText}"`;"""

new_triage = """    const triagePrompt = `You are a strict routing evaluator. Does this message ask ANY question or mention ANY detail regarding 'Mission Control' (including pricing, costs, system requirements, features, general info, or asking to speak to a human)? 
If NO (completely unrelated), output exactly: NO
If YES (related to Mission Control), output YES followed by a pipe '|' and exactly one of these statuses: 
- 'Leads' (asking for price/cost/quote)
- 'Handoff to human' (asking for a person/human)
- 'Prospect' (general questions, requirements, features, what is it, etc.)
Example output: YES|Prospect
Message: "${safeText}"`;"""

content = content.replace(old_triage, new_triage)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
