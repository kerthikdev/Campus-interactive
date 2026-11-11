with open('/Users/kerthik/Downloads/Playground/learnhub/backend/seed.py') as f:
    text = f.read()

old_block = '''    # 4. Module 2 Only for Course 1 (Linux OS + Shell Scripting + AI)
    m2 = models.Module(id="m2", course_id="c1", title="Module 2: Linux OS + Shell Scripting + AI", order=1)
    db.add(m2)
    db.commit()

    lessons = [
        models.Lesson(id="l_m2_1", module_id="m2", title="2.1 Linux Fundamentals & Kernel Traversal", type="video", duration="45 min", order=1, is_completed=True),
        models.Lesson(id="l_m2_2", module_id="m2", title="2.2 Enterprise Distributions & Package Governance", type="video", duration="40 min", order=2, is_completed=True),
        models.Lesson(id="l_m2_3", module_id="m2", title="2.3 Filesystem Hierarchy Standard & Permissions", type="exercise", duration="50 min", order=3, is_completed=False),
        models.Lesson(id="l_m2_4", module_id="m2", title="2.4 Text Wrangling: grep, awk, sed pipelines", type="exercise", duration="60 min", order=4, is_completed=False),
        models.Lesson(id="l_m2_5", module_id="m2", title="2.5 Process Orchestration & Systemd Daemons", type="video", duration="50 min", order=5, is_completed=False),
        models.Lesson(id="l_m2_6", module_id="m2", title="2.6 Network Diagnostics & System Health Triaging", type="exercise", duration="45 min", order=6, is_completed=False),
        models.Lesson(id="l_m2_7", module_id="m2", title="2.7 Bash Shell Scripting & Defensive Standards", type="video", duration="60 min", order=7, is_completed=False),
        models.Lesson(id="l_m2_8", module_id="m2", title="2.8 Six Real-World Production Automation Projects", type="exercise", duration="90 min", order=8, is_completed=False),
        models.Lesson(id="l_m2_9", module_id="m2", title="2.9 AI-Assisted DevOps (ChatGPT & GitHub Copilot)", type="exercise", duration="50 min", order=9, is_completed=False),
        models.Lesson(id="l_m2_10", module_id="m2", title="2.10 On-Call Incident Triage & 25 Hands-on Labs", type="quiz", duration="60 min", order=10, is_completed=False),
    ]'''

new_block = '''    # 4. Module 1: All 16 Linux Management Areas for DevOps
    m1 = models.Module(id="m1", course_id="c1", title="Module 1: Complete Linux System Administration & Management", order=1)
    db.add(m1)
    db.commit()

    lessons = [
        models.Lesson(id="l_m1_1", module_id="m1", title="1. User & Group Management", type="video", duration="45 min", order=1, is_completed=True),
        models.Lesson(id="l_m1_2", module_id="m1", title="2. File & Directory Management", type="exercise", duration="50 min", order=2, is_completed=True),
        models.Lesson(id="l_m1_3", module_id="m1", title="3. File Permission Management", type="exercise", duration="45 min", order=3, is_completed=False),
        models.Lesson(id="l_m1_4", module_id="m1", title="4. Process Management", type="video", duration="50 min", order=4, is_completed=False),
        models.Lesson(id="l_m1_5", module_id="m1", title="5. Package Management", type="exercise", duration="45 min", order=5, is_completed=False),
        models.Lesson(id="l_m1_6", module_id="m1", title="6. Disk & Storage Management", type="exercise", duration="60 min", order=6, is_completed=False),
        models.Lesson(id="l_m1_7", module_id="m1", title="7. Network Management", type="exercise", duration="55 min", order=7, is_completed=False),
        models.Lesson(id="l_m1_8", module_id="m1", title="8. Service Management", type="video", duration="50 min", order=8, is_completed=False),
        models.Lesson(id="l_m1_9", module_id="m1", title="9. Log Management", type="exercise", duration="45 min", order=9, is_completed=False),
        models.Lesson(id="l_m1_10", module_id="m1", title="10. Storage & Backup Management", type="exercise", duration="50 min", order=10, is_completed=False),
        models.Lesson(id="l_m1_11", module_id="m1", title="11. Security Management", type="video", duration="55 min", order=11, is_completed=False),
        models.Lesson(id="l_m1_12", module_id="m1", title="12. Environment & Variable Management", type="exercise", duration="40 min", order=12, is_completed=False),
        models.Lesson(id="l_m1_13", module_id="m1", title="13. Job & Task Management", type="exercise", duration="45 min", order=13, is_completed=False),
        models.Lesson(id="l_m1_14", module_id="m1", title="14. Performance Management", type="video", duration="50 min", order=14, is_completed=False),
        models.Lesson(id="l_m1_15", module_id="m1", title="15. Kernel & Boot Management", type="video", duration="50 min", order=15, is_completed=False),
        models.Lesson(id="l_m1_16", module_id="m1", title="16. Shell & Script Management", type="exercise", duration="60 min", order=16, is_completed=False),
    ]'''

if old_block in text:
    text = text.replace(old_block, new_block)
    with open('/Users/kerthik/Downloads/Playground/learnhub/backend/seed.py', 'w') as f:
        f.write(text)
    print("Updated backend seed.py successfully!")
else:
    print("Old block not found in backend seed.py")
