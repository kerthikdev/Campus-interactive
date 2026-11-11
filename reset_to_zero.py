import re

# 1. Update DashboardPage.tsx
with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/DashboardPage.tsx') as f:
    dash = f.read()

# Replace isEnrolled initial state: default to FALSE (Not Enrolled)
dash = re.sub(
    r"const \[isEnrolled, setIsEnrolled\] = useState<boolean>\(\(\) => \{.*?\}\);",
    '''const [isEnrolled, setIsEnrolled] = useState<boolean>(() => {
    const stored = localStorage.getItem('learnhub_linux_enrolled');
    return stored === 'true'; // Default FALSE (Not Enrolled - starts at 0!)
  });''',
    dash,
    flags=re.DOTALL
)

# Replace initial todayMinutes and timerSeconds to 0
dash = re.sub(r"const \[todayMinutes, setTodayMinutes\] = useState<number>\(\d+\);", "const [todayMinutes, setTodayMinutes] = useState<number>(0);", dash)
dash = re.sub(r"const \[timerSeconds, setTimerSeconds\] = useState<number>\(\d+\);", "const [timerSeconds, setTimerSeconds] = useState<number>(0);", dash)

# Replace streakDays with all 0s
old_streak_days_pattern = r"const streakDays = \[.*?\];"
new_streak_days = '''const streakDays = [
    { day: 1, label: 'Sun', studiedMins: 0, lessons: 'Not started yet', completed: false },
    { day: 2, label: 'Mon', studiedMins: 0, lessons: 'Not started yet', completed: false },
    { day: 3, label: 'Tue', studiedMins: 0, lessons: 'Not started yet', completed: false },
    { day: 4, label: 'Wed', studiedMins: 0, lessons: 'Not started yet', completed: false },
    { day: 5, label: 'Thu', studiedMins: todayMinutes, lessons: todayMinutes > 0 ? `Today: ${formatDuration(todayMinutes)}` : 'Today: Ready to begin (0m)', completed: todayMinutes > 0, isToday: true },
    { day: 6, label: 'Fri', studiedMins: 0, lessons: 'Upcoming', completed: false },
    { day: 7, label: 'Sat', studiedMins: 0, lessons: 'Upcoming', completed: false },
  ];'''
dash = re.sub(old_streak_days_pattern, new_streak_days, dash, flags=re.DOTALL)

# Replace streak metrics:
dash = dash.replace("{user?.streak || 7}-Day Active Streak!", "0-Day Active Streak")
dash = dash.replace("7 Days 🔥", "0 Days")
dash = dash.replace("14 Days ⚡", "0 Days")
dash = dash.replace("2 Active 🛡️", "0 Active")
dash = dash.replace("🔥 7 Days", "0 Days")
dash = dash.replace("5/7 Days Active", "0/7 Days Active")
dash = dash.replace("7 of 14 Days (50%)", "0 of 14 Days (0%)")
dash = re.sub(r'<Progress value=\{50\} size="sm" color="warning" />', '<Progress value={0} size="sm" color="warning" />', dash)
dash = dash.replace("Total: ~13.5 hours", "Total: 0 hours")

# Replace weekly chart with 0s
old_weekly_chart = r"const weeklyTimeChart = \[.*?\];"
new_weekly_chart = '''const weeklyTimeChart = [
    { day: 'Sun', hours: 0 },
    { day: 'Mon', hours: 0 },
    { day: 'Tue', hours: 0 },
    { day: 'Wed', hours: 0 },
    { day: 'Thu', hours: Number((todayMinutes / 60).toFixed(2)) },
    { day: 'Fri', hours: 0 },
    { day: 'Sat', hours: 0 },
  ];'''
dash = re.sub(old_weekly_chart, new_weekly_chart, dash, flags=re.DOTALL)

# Replace 16 disciplines mastery with 0
dash = dash.replace("2 of 16 Completed (12.5%)", "0 of 16 Completed (0%)")
dash = dash.replace('<Progress value={12.5} size="sm" color="primary" />', '<Progress value={0} size="sm" color="primary" />')

# Replace disciplines array so none have done: true
old_disciplines = r"\{\s*name: '1\. User & Group Management', done: true\s*\},"
new_disciplines = "{ name: '1. User & Group Management', current: true },"
dash = re.sub(old_disciplines, new_disciplines, dash)

old_disciplines2 = r"\{\s*name: '2\. File & Directory \(FHS/Inodes\)', done: true\s*\},"
new_disciplines2 = "{ name: '2. File & Directory (FHS/Inodes)' },"
dash = re.sub(old_disciplines2, new_disciplines2, dash)

dash = dash.replace("{ name: '3. Permissions & POSIX ACLs', current: true },", "{ name: '3. Permissions & POSIX ACLs' },")

with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/DashboardPage.tsx', 'w') as f:
    f.write(dash)

print("DashboardPage.tsx reset to 0!")

# 2. Update productionData.ts and mockData.ts to make Sarah's xp: 0, streak: 0, and all lesson completion 0
for filepath in ['/Users/kerthik/Downloads/Playground/learnhub/src/data/productionData.ts', '/Users/kerthik/Downloads/Playground/learnhub/src/data/mockData.ts']:
    with open(filepath) as f:
        data_text = f.read()

    # Sarah's streak and xp
    data_text = re.sub(r'id:\s*\'u1\',.*?xp:\s*\d+,.*?streak:\s*\d+,', "id: 'u1',\n    name: 'Sarah Johnson',\n    email: 'sarah@learnhub.dev',\n    role: 'student',\n    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',\n    bio: 'Aspiring DevOps engineer passionate about cloud technologies.',\n    skills: ['Linux', 'Git', 'Docker', 'AWS Basics'],\n    xp: 0,\n    streak: 0,", data_text, flags=re.DOTALL)

    # Set all lesson isCompleted to false
    data_text = data_text.replace('"isCompleted": true', '"isCompleted": false')
    data_text = data_text.replace('"isCompleted": True', '"isCompleted": False')
    data_text = data_text.replace('isCompleted: true', 'isCompleted: false')

    # Set course completionRate to 0
    data_text = re.sub(r'completionRate:\s*\d+,', 'completionRate: 0,', data_text)

    # Set enrollments completionPercentage to 0
    data_text = re.sub(r'completionPercentage:\s*[\d\.]+,', 'completionPercentage: 0,', data_text)

    # Set tasks completion to 0
    data_text = re.sub(r'completionPercentage:\s*\d+,', 'completionPercentage: 0,', data_text)

    with open(filepath, 'w') as f:
        f.write(data_text)

print("productionData.ts and mockData.ts reset to 0!")

# 3. Update AssignmentsPage.tsx submittedIds initial state to empty Set (0)
with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/AssignmentsPage.tsx') as f:
    asgn_page = f.read()

asgn_page = re.sub(
    r"const \[submittedIds, setSubmittedIds\] = useState<Set<string>>\(.*?new Set\(\['asgn_1_1', 'asgn_1_2'\]\)\);",
    '''const [submittedIds, setSubmittedIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('learnhub_submitted_assignments');
    return saved ? new Set(JSON.parse(saved)) : new Set(); // Default 0 submitted!
  });''',
    asgn_page,
    flags=re.DOTALL
)

with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/AssignmentsPage.tsx', 'w') as f:
    f.write(asgn_page)

print("AssignmentsPage.tsx reset to 0 submitted!")

# 4. Update CourseDetailPage.tsx so completedLessonIds starts at 0
with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/CourseDetailPage.tsx') as f:
    course_page = f.read()

course_page = re.sub(
    r"const \[completedLessonIds, setCompletedLessonIds\] = useState<Set<string>>\(.*?course\?\.modules.*?map\(l => l\.id\) \|\| \[\]\);\s*\}\);",
    '''const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('learnhub_completed_lessons');
    return saved ? new Set(JSON.parse(saved)) : new Set(); // Default 0 completed!
  });''',
    course_page,
    flags=re.DOTALL
)

with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/CourseDetailPage.tsx', 'w') as f:
    f.write(course_page)

print("CourseDetailPage.tsx reset to 0 completed!")
