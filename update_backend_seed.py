import json

with open('/Users/kerthik/Downloads/Playground/learnhub/src/data/mockData.ts') as f:
    text = f.read()

# Extract assignments from mockData.ts
start = text.find('export const mockAssignments: Assignment[] = ') + len('export const mockAssignments: Assignment[] = ')
end = text.find(';\n\n// ─── SUBMISSIONS ───────')
asgns_json = text[start:end].strip()
asgns = json.loads(asgns_json)

# Now read backend/seed.py
with open('/Users/kerthik/Downloads/Playground/learnhub/backend/seed.py') as f:
    seed_code = f.read()

# Build python assignments code
assignments_py = "    # 6. Real Production Assignments (48 Modules + 4 Capstone Projects)\n"
assignments_py += "    now = datetime.datetime.utcnow()\n"
assignments_py += "    assignments = [\n"

for a in asgns:
    desc_escaped = a['description'].replace('"', '\\"').replace('\n', ' ')
    instr_escaped = a['instructions'].replace('"', '\\"').replace('\n', '\\n')
    title_escaped = a['title'].replace('"', '\\"')
    
    assignments_py += f'''        models.Assignment(
            id="{a['id']}",
            title="{title_escaped}",
            description="{desc_escaped}",
            instructions="{instr_escaped}",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks={a['maxMarks']},
            difficulty="{a['difficulty']}",
            status="{a['status']}"
        ),
'''

assignments_py += "    ]\n"

# Replace block in seed_code
old_start = seed_code.find('    # 6. Assignments')
old_end = seed_code.find('    db.add_all(assignments)\n    db.commit()')

if old_start != -1 and old_end != -1:
    seed_code = seed_code[:old_start] + assignments_py + seed_code[old_end:]
    
    # Also update submissions to reference asgn_1_1 and asgn_1_2
    seed_code = seed_code.replace('assignment_id="a1"', 'assignment_id="asgn_1_1"')
    seed_code = seed_code.replace('assignment_id="a2"', 'assignment_id="asgn_1_2"')
    
    with open('/Users/kerthik/Downloads/Playground/learnhub/backend/seed.py', 'w') as f:
        f.write(seed_code)
    print("backend/seed.py updated with all 52 production assignments!")
else:
    print("Could not find assignments block in backend/seed.py")
