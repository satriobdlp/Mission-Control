with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# We will just replace the first instance of the Document Modal block completely
modal_start = "{/* Document Modal */}"
first_idx = content.find(modal_start)
second_idx = content.find(modal_start, first_idx + 1)

if second_idx != -1:
    # Find the end of the first modal block. It ends with:
    #               {selectedDoc.content}
    #             </div>
    #           </div>
    #         </div>
    #       )}
    end_str = "      )}\n"
    end_idx = content.find(end_str, first_idx) + len(end_str)
    
    # Remove it
    content = content[:first_idx] + content[end_idx:]

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
