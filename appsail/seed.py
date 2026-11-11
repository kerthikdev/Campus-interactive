import datetime
from database import engine, Base, SessionLocal
import models
from auth import get_password_hash

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(models.User).first():
        print("Database already seeded.")
        db.close()
        return

    print("Seeding database with realistic LearnHub demo data...")

    # 1. Roles
    roles = [
        models.Role(id="admin", name="Administrator", description="Platform-wide full access"),
        models.Role(id="trainer", name="Trainer", description="Course, assignment, and grading instructor"),
        models.Role(id="student", name="Student", description="Enrolled learner and trainee"),
    ]
    db.add_all(roles)
    db.commit()

    # 2. Users
    pwd = get_password_hash("password")
    users = [
        models.User(
            id="u1",
            email="sarah@learnhub.dev",
            hashed_password=pwd,
            name="Sarah Johnson",
            role="student",
            avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
            bio="Aspiring DevOps engineer passionate about cloud technologies, CI/CD, and Linux automation.",
            skills="Linux,Git,Docker,AWS Basics",
            xp=2450,
            streak=7,
            is_active=True
        ),
        models.User(
            id="u2",
            email="mark@learnhub.dev",
            hashed_password=pwd,
            name="Mark Chen",
            role="trainer",
            avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=mark",
            bio="Senior DevOps Engineer with 8+ years experience in AWS, Kubernetes, and GitOps.",
            skills="AWS,Kubernetes,Terraform,CI/CD,Docker",
            xp=15200,
            streak=42,
            is_active=True
        ),
        models.User(
            id="u3",
            email="admin@learnhub.dev",
            hashed_password=pwd,
            name="Platform Administrator",
            role="admin",
            avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
            bio="LearnHub Master Operations & Compliance Lead.",
            skills="",
            xp=0,
            streak=0,
            is_active=True
        ),
        models.User(
            id="u4",
            email="priya@learnhub.dev",
            hashed_password=pwd,
            name="Priya Sharma",
            role="student",
            avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=priya",
            bio="Full-stack developer transitioning to Cloud Native & Site Reliability Engineering.",
            skills="Python,Linux,Git",
            xp=1820,
            streak=3,
            is_active=True
        ),
        models.User(
            id="u5",
            email="alex@learnhub.dev",
            hashed_password=pwd,
            name="Alex Rivera",
            role="student",
            avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=alex",
            bio="Cloud enthusiast and open-source contributor.",
            skills="AWS,Docker,Python",
            xp=3100,
            streak=15,
            is_active=True
        ),
        models.User(
            id="u6",
            email="lisa@learnhub.dev",
            hashed_password=pwd,
            name="Lisa Park",
            role="trainer",
            avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=lisa",
            bio="Platform engineering expert, SRE practitioner, and technical author.",
            skills="Python,Kubernetes,Monitoring,SRE",
            xp=9800,
            streak=28,
            is_active=True
        ),
    ]
    db.add_all(users)
    db.commit()

    # 3. Courses
    courses = [
        models.Course(
            id="c1",
            title="AWS & DevOps Masterclass",
            description="Complete guide to AWS cloud infrastructure, automation, and modern DevOps pipelines.",
            instructor_id="u2",
            duration="48 hours",
            category="DevOps",
            level="intermediate",
            is_published=True
        ),
        models.Course(
            id="c2",
            title="Python for DevOps Engineers",
            description="Learn Python scripting, automation, Boto3 AWS SDK usage, and log analysis.",
            instructor_id="u6",
            duration="30 hours",
            category="Python",
            level="beginner",
            is_published=True
        ),
        models.Course(
            id="c3",
            title="Kubernetes Advanced Patterns",
            description="Production-grade K8s architectures, Helm packaging, custom controllers, and service meshes.",
            instructor_id="u2",
            duration="36 hours",
            category="Kubernetes",
            level="advanced",
            is_published=True
        ),
    ]
    db.add_all(courses)
    db.commit()

    # 4. Module 1: All 16 Linux Management Areas for DevOps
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
    ]
    db.add_all(lessons)
    db.commit()

    # 5. Course Enrollments
    enrollments = [
        models.CourseEnrollment(id="e1", user_id="u1", course_id="c1", completion_percentage=32.0),
        models.CourseEnrollment(id="e2", user_id="u1", course_id="c2", completion_percentage=60.0),
        models.CourseEnrollment(id="e3", user_id="u4", course_id="c1", completion_percentage=18.0),
        models.CourseEnrollment(id="e4", user_id="u5", course_id="c1", completion_percentage=45.0),
    ]
    db.add_all(enrollments)
    db.commit()

    # 6. Real Production Assignments (48 Modules + 4 Capstone Projects)
    now = datetime.datetime.utcnow()
    assignments = [
        models.Assignment(
            id="asgn_1_1",
            title="Assignment 1.1 – Company User Management",
            description="You are a Linux administrator responsible for managing employee accounts.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: You are a Linux administrator responsible for managing employee accounts.\n\nTasks:\n1. Create users: developer1, developer2, tester1, admin1.\n2. Create groups: developers, testers, admins.\n3. Assign users to their respective groups.\n4. Set passwords for all users.\n5. Display all users and groups.\n6. Verify group memberships.\n7. Delete tester1 and recreate the account.\n8. Explain the difference between useradd, usermod and userdel.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_1_2",
            title="Assignment 1.2 – User Security Management",
            description="Audit system credentials and configure password aging rules.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit system credentials and configure password aging rules.\n\nTasks:\n1. Inspect /etc/passwd.\n2. Inspect /etc/shadow using sudo.\n3. Inspect /etc/group.\n4. Configure password expiration for developer1.\n5. Set password minimum and maximum age.\n6. Lock developer2 account.\n7. Unlock developer2 account.\n8. Configure sudo access for admin1.\n9. Verify sudo permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_1_3",
            title="Assignment 1.3 – Troubleshooting",
            description="A developer reports that they cannot access a shared directory.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A developer reports that they cannot access a shared directory.\n\nTasks:\n1. Identify the user's groups.\n2. Check directory ownership.\n3. Identify the permission issue.\n4. Correct the group membership.\n5. Correct the directory permissions.\n6. Verify the developer can access the directory.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_2_1",
            title="Assignment 2.1 – Project Directory Creation",
            description="Create a directory structure for a software development company.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Create a directory structure for a software development company.\n\nTasks:\n1. Create a directory named company.\n2. Create developers, testers, devops and shared directories.\n3. Create five files inside each directory.\n4. Copy files between directories.\n5. Move files to different locations.\n6. Rename files.\n7. Delete unnecessary files.\n8. Display the complete directory structure.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_2_2",
            title="Assignment 2.2 – Linux File System Exploration",
            description="Investigate Linux directory hierarchy and identify critical files.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Investigate Linux directory hierarchy and identify critical files.\n\nTasks:\n1. Explore /etc, /var, /home, /tmp, /usr, /opt and /root.\n2. Identify the purpose of each directory.\n3. Find configuration files inside /etc.\n4. Identify log files inside /var/log.\n5. Explore /proc and /sys.\n6. Find files larger than 10 MB.\n7. Find files modified within the last 24 hours.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_2_3",
            title="Assignment 2.3 – Links & File Attributes",
            description="Experiment with hard/soft links and immutable attributes.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Experiment with hard/soft links and immutable attributes.\n\nTasks:\n1. Create a sample file.\n2. Create a hard link.\n3. Create a symbolic link.\n4. Compare both links.\n5. Delete the original file and observe what happens.\n6. Use lsattr to inspect file attributes.\n7. Apply the immutable attribute using chattr.\n8. Try modifying and deleting the file.\n9. Remove the immutable attribute.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_3_1",
            title="Assignment 3.1 – Permission Configuration",
            description="Configure file access controls across development teams.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Configure file access controls across development teams.\n\nTasks:\n1. Create three users: dev1, dev2, tester1.\n2. Create a shared directory.\n3. Configure ownership using chown.\n4. Configure groups using chgrp.\n5. Apply permissions using chmod.\n6. Test read, write and execute access.\n7. Compare symbolic and numeric permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_3_2",
            title="Assignment 3.2 – Advanced Permissions",
            description="Configure granular multi-user permissions with POSIX ACLs.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Configure granular multi-user permissions with POSIX ACLs.\n\nTasks:\n1. Create files with different default permissions.\n2. Configure umask.\n3. Apply ACL permissions using setfacl.\n4. Inspect ACLs using getfacl.\n5. Give one user read-only access.\n6. Give another user read/write access.\n7. Remove ACL permissions.\n8. Verify the final access permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_3_3",
            title="Assignment 3.3 – Permission Troubleshooting",
            description="A deployment script is failing with 'Permission denied'.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A deployment script is failing with 'Permission denied'.\n\nTasks:\n1. Identify the script owner.\n2. Check file permissions.\n3. Check directory permissions.\n4. Verify group membership.\n5. Identify the incorrect permission.\n6. Fix the problem.\n7. Execute the script successfully.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_4_1",
            title="Assignment 4.1 – Process Monitoring",
            description="Monitor active system processes and isolate high-resource consumers.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Monitor active system processes and isolate high-resource consumers.\n\nTasks:\n1. Display running processes using ps.\n2. Monitor processes using top.\n3. Install and use htop.\n4. Find the process ID of a running application.\n5. Identify the highest CPU-consuming process.\n6. Identify the highest memory-consuming process.\n7. Display processes belonging to a specific user.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_4_2",
            title="Assignment 4.2 – Process Control",
            description="Manage job states, background workers, and signals.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Manage job states, background workers, and signals.\n\nTasks:\n1. Start five background processes.\n2. Display background jobs.\n3. Move a job to the foreground.\n4. Move a running job to the background.\n5. Terminate a process using kill.\n6. Terminate processes using killall.\n7. Experiment with SIGTERM and SIGKILL.\n8. Change process priority using nice.\n9. Modify priority using renice.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_4_3",
            title="Assignment 4.3 – Process Troubleshooting",
            description="A Linux server is becoming slow because an application is consuming excessive CPU.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A Linux server is becoming slow because an application is consuming excessive CPU.\n\nTasks:\n1. Identify the problematic process.\n2. Find its PID.\n3. Monitor CPU and memory consumption.\n4. Check its process priority.\n5. Change its priority.\n6. Terminate the process safely if necessary.\n7. Document the issue and resolution.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_5_1",
            title="Assignment 5.1 – APT Package Management",
            description="Administer production packages and repositories on Ubuntu.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Administer production packages and repositories on Ubuntu.\n\nTasks:\n1. Update package repositories.\n2. Install Nginx.\n3. Install Git, Curl, Wget and Htop.\n4. List installed packages.\n5. Find package information.\n6. Upgrade installed packages.\n7. Remove a package.\n8. Inspect package dependencies using apt and dpkg.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_5_2",
            title="Assignment 5.2 – Multiple Package Managers",
            description="Compare Linux package managers and language toolchains.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Compare Linux package managers and language toolchains.\n\nTasks:\n1. Research the differences between APT, DNF, YUM and RPM.\n2. Install Python packages using pip in a virtual environment.\n3. Install Node.js packages using npm.\n4. Display installed Python packages.\n5. Display installed Node.js packages.\n6. Remove an installed package.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_5_3",
            title="Assignment 5.3 – Package Troubleshooting",
            description="An application installation fails because of dependency issues.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: An application installation fails because of dependency issues.\n\nTasks:\n1. Inspect the package error.\n2. Identify missing dependencies.\n3. Check repository configuration.\n4. Repair broken package dependencies where applicable.\n5. Retry the installation.\n6. Verify the application installation.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_6_1",
            title="Assignment 6.1 – Disk Monitoring",
            description="Monitor block devices, filesystem saturation, and folder sizes.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Monitor block devices, filesystem saturation, and folder sizes.\n\nTasks:\n1. Display available disks using lsblk.\n2. Check filesystem usage using df -h.\n3. Check directory usage using du -sh.\n4. Identify the largest directories.\n5. Check mounted filesystems.\n6. Identify filesystem types.\n7. Generate a disk usage report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_6_2",
            title="Assignment 6.2 – Partition & Filesystem Management",
            description="Attach disposable disk, partition, format and mount persistently.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Attach disposable disk, partition, format and mount persistently.\n\nTasks:\n1. Attach a disposable virtual disk.\n2. Inspect the disk using fdisk -l.\n3. Create a partition.\n4. Format the partition using ext4.\n5. Create a mount directory.\n6. Mount the partition.\n7. Create files inside the mounted filesystem.\n8. Unmount the filesystem.\n9. Configure persistent mounting using /etc/fstab in the disposable VM.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_6_3",
            title="Assignment 6.3 – Advanced Storage (LVM & RAID)",
            description="Build an LVM storage pool and compare RAID architectures.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Build an LVM storage pool and compare RAID architectures.\n\nTasks:\n1. Explain the difference between ext4 and XFS.\n2. Create a physical volume using LVM.\n3. Create a volume group.\n4. Create a logical volume.\n5. Format and mount the logical volume.\n6. Extend the logical volume.\n7. Explore RAID 0, RAID 1, RAID 5, RAID 6 and RAID 10.\n8. Explain the differences between LVM and RAID.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_7_1",
            title="Assignment 7.1 – Network Inspection",
            description="Audit network interfaces, gateways, and DNS resolvers.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit network interfaces, gateways, and DNS resolvers.\n\nTasks:\n1. Display IP addresses using ip addr.\n2. Display network interfaces.\n3. Display routing information.\n4. Identify the default gateway.\n5. Inspect DNS configuration.\n6. Check connectivity using ping.\n7. Trace network routes using traceroute.\n8. Resolve domain names using dig.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_7_2",
            title="Assignment 7.2 – Network Configuration",
            description="Explore Netplan and configure static vs dynamic addressing.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Explore Netplan and configure static vs dynamic addressing.\n\nTasks:\n1. Identify the network configuration method used by Ubuntu.\n2. Explore Netplan configuration.\n3. Configure a static IP in a disposable VM or isolated lab.\n4. Configure DNS servers.\n5. Inspect the routing table.\n6. Verify network connectivity.\n7. Explain the difference between DHCP and static IP.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_7_3",
            title="Assignment 7.3 – Firewall & Network Troubleshooting",
            description="Lock down ports with UFW and diagnose connection drops.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Lock down ports with UFW and diagnose connection drops.\n\nTasks:\n1. Install UFW.\n2. Allow SSH traffic.\n3. Allow HTTP and HTTPS traffic.\n4. Block a test port.\n5. Inspect firewall rules.\n6. Test connectivity.\n7. Identify DNS resolution failures.\n8. Troubleshoot an unreachable application server.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_8_1",
            title="Assignment 8.1 – Service Administration",
            description="Administer web servers and systemd service states.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Administer web servers and systemd service states.\n\nTasks:\n1. Install Nginx.\n2. Start Nginx using systemctl.\n3. Stop Nginx.\n4. Restart Nginx.\n5. Reload Nginx.\n6. Enable Nginx at boot.\n7. Disable Nginx at boot.\n8. List active services.\n9. Inspect Nginx service status.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_8_2",
            title="Assignment 8.2 – Custom Systemd Service",
            description="Wrap a custom Python background application into a systemd service unit.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Wrap a custom Python background application into a systemd service unit.\n\nTasks:\n1. Create a Python application.\n2. Create a systemd service file.\n3. Configure the application to run as a service.\n4. Start the service.\n5. Enable the service at boot.\n6. Inspect its status.\n7. Stop and restart the service.\n8. View service logs.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_8_3",
            title="Assignment 8.3 – Service Troubleshooting",
            description="An application service fails to start during deployment.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: An application service fails to start during deployment.\n\nTasks:\n1. Inspect service status.\n2. Inspect systemd logs.\n3. Identify the configuration problem.\n4. Fix the service file.\n5. Reload systemd.\n6. Restart the service.\n7. Verify application availability.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_9_1",
            title="Assignment 9.1 – Linux Log Exploration",
            description="Navigate /var/log, stream live events, and filter text patterns.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Navigate /var/log, stream live events, and filter text patterns.\n\nTasks:\n1. Explore /var/log.\n2. Identify system logs.\n3. Identify authentication logs.\n4. Identify application logs.\n5. Read logs using cat, less and tail.\n6. Search logs using grep.\n7. Monitor logs continuously using tail -f.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_9_2",
            title="Assignment 9.2 – Journal Management",
            description="Query binary journald logs, filter by service and boot times.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Query binary journald logs, filter by service and boot times.\n\nTasks:\n1. Display system journal entries.\n2. Display logs for Nginx.\n3. Filter logs by time.\n4. Display recent boot logs.\n5. Inspect kernel logs using dmesg.\n6. Identify failed services.\n7. Find authentication failures.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_9_3",
            title="Assignment 9.3 – Log Troubleshooting",
            description="An application is returning HTTP 500 errors in production.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: An application is returning HTTP 500 errors in production.\n\nTasks:\n1. Inspect application logs.\n2. Inspect Nginx error logs.\n3. Identify the timestamp of the error.\n4. Find repeated errors.\n5. Identify the root cause from the available evidence.\n6. Fix the issue.\n7. Configure log rotation.\n8. Prepare an incident report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_10_1",
            title="Assignment 10.1 – Backup Creation",
            description="Create versioned archives with tar and gzip.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Create versioned archives with tar and gzip.\n\nTasks:\n1. Create a sample project directory.\n2. Create a compressed backup using tar.\n3. Compress files using gzip.\n4. Extract backup files.\n5. Verify backup contents.\n6. Create date-based backup filenames.\n7. Maintain multiple backup versions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_10_2",
            title="Assignment 10.2 – Backup Automation",
            description="Develop an automated Bash backup engine with verification and retention.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Develop an automated Bash backup engine with verification and retention.\n\nTasks:\n1. Write a Bash backup script.\n2. Automate directory backups.\n3. Implement incremental backup concepts.\n4. Configure backup logging.\n5. Add error handling.\n6. Verify backup integrity.\n7. Restore a deleted file.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_10_3",
            title="Assignment 10.3 – Remote Backup",
            description="Implement offsite remote replication using SSH, SCP and Rsync.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Implement offsite remote replication using SSH, SCP and Rsync.\n\nTasks:\n1. Configure SSH connectivity between two lab machines.\n2. Copy files using scp.\n3. Transfer directories using rsync.\n4. Explore SFTP.\n5. Configure a remote backup destination.\n6. Test restoration from the remote server.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_11_1",
            title="Assignment 11.1 – SSH Security",
            description="Harden OpenSSH daemon and configure Ed25519 public-key auth.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Harden OpenSSH daemon and configure Ed25519 public-key auth.\n\nTasks:\n1. Install and inspect SSH.\n2. Generate an SSH key pair.\n3. Configure public-key authentication.\n4. Connect to a remote server.\n5. Inspect SSH configuration.\n6. Configure appropriate SSH access restrictions.\n7. Verify that key-based login works.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_11_2",
            title="Assignment 11.2 – Linux Firewall Security",
            description="Audit open sockets with ss and configure ingress security perimeter.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit open sockets with ss and configure ingress security perimeter.\n\nTasks:\n1. Configure UFW.\n2. Allow only required ports.\n3. Inspect listening ports using ss.\n4. Identify exposed services.\n5. Configure firewall rules.\n6. Verify allowed and blocked connectivity.\n7. Document security rules.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_11_3",
            title="Assignment 11.3 – Advanced Security (Fail2ban & MAC)",
            description="Mitigate brute force attacks with Fail2ban and explore AppArmor.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Mitigate brute force attacks with Fail2ban and explore AppArmor.\n\nTasks:\n1. Install Fail2ban.\n2. Inspect Fail2ban status.\n3. Understand SSH brute-force protection.\n4. Explore AppArmor profiles.\n5. Understand SELinux concepts and security contexts.\n6. Inspect authentication logs.\n7. Prepare a Linux security audit report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_12_1",
            title="Assignment 12.1 – Environment Variables",
            description="Manage local vs exported environment variables.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Manage local vs exported environment variables.\n\nTasks:\n1. Create five environment variables.\n2. Export variables.\n3. Display variables using printenv.\n4. Inspect variables using env.\n5. Access variables inside a Bash script.\n6. Unset environment variables.\n7. Explain the difference between local and exported variables.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_12_2",
            title="Assignment 12.2 – Environment Configuration",
            description="Configure user shell profiles (.bashrc, .profile) and system PATH.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Configure user shell profiles (.bashrc, .profile) and system PATH.\n\nTasks:\n1. Explore .bashrc.\n2. Explore .profile.\n3. Configure a custom PATH.\n4. Create user-level environment variables.\n5. Understand system-wide environment variables.\n6. Configure application-specific environment variables.\n7. Verify environment persistence across login sessions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_12_3",
            title="Assignment 12.3 – Environment Troubleshooting",
            description="A deployment script cannot find the Python executable.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A deployment script cannot find the Python executable.\n\nTasks:\n1. Inspect PATH.\n2. Identify the Python installation path.\n3. Correct PATH configuration.\n4. Verify command availability.\n5. Configure the environment correctly.\n6. Test the deployment script.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_13_1",
            title="Assignment 13.1 – Cron Scheduling",
            description="Automate recurring maintenance routines with crontab.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Automate recurring maintenance routines with crontab.\n\nTasks:\n1. Display current cron jobs.\n2. Create a cron job that runs every minute.\n3. Create a job that runs every day.\n4. Create a job that runs every Sunday.\n5. Schedule a daily backup at 11 PM.\n6. Remove an existing cron job.\n7. Inspect cron execution logs.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_13_2",
            title="Assignment 13.2 – At & Batch Scheduling",
            description="Schedule one-off asynchronous execution with at and batch.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Schedule one-off asynchronous execution with at and batch.\n\nTasks:\n1. Schedule a one-time task using at.\n2. List pending jobs.\n3. Remove a scheduled job.\n4. Explore batch scheduling.\n5. Compare cron, at and batch.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_13_3",
            title="Assignment 13.3 – Cron Troubleshooting",
            description="A scheduled backup script works manually but not through cron.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A scheduled backup script works manually but not through cron.\n\nTasks:\n1. Inspect the cron configuration.\n2. Verify script permissions.\n3. Inspect environment variables.\n4. Configure absolute paths.\n5. Check cron logs.\n6. Fix the scheduling issue.\n7. Verify successful execution.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_14_1",
            title="Assignment 14.1 – CPU Monitoring",
            description="Audit CPU utilization, load averages, and multi-core metrics.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit CPU utilization, load averages, and multi-core metrics.\n\nTasks:\n1. Check system uptime.\n2. Inspect load average.\n3. Monitor CPU usage using top.\n4. Inspect CPU information.\n5. Use mpstat.\n6. Identify CPU-intensive processes.\n7. Generate a CPU monitoring report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="easy",
            status="published"
        ),
        models.Assignment(
            id="asgn_14_2",
            title="Assignment 14.2 – Memory & Disk Performance",
            description="Detect memory starvation, swap thrashing, and disk I/O bottlenecks.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Detect memory starvation, swap thrashing, and disk I/O bottlenecks.\n\nTasks:\n1. Inspect memory using free -h.\n2. Monitor memory using vmstat.\n3. Inspect swap usage.\n4. Check disk usage.\n5. Monitor disk I/O using iostat.\n6. Understand disk utilization and I/O wait.\n7. Identify performance bottlenecks.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_14_3",
            title="Assignment 14.3 – Performance Troubleshooting",
            description="A Linux application server is responding slowly.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A Linux application server is responding slowly.\n\nTasks:\n1. Check CPU utilization.\n2. Check memory utilization.\n3. Check disk I/O.\n4. Check network activity.\n5. Identify the bottleneck.\n6. Find the process responsible.\n7. Apply a corrective action.\n8. Compare system performance before and after the fix.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_15_1",
            title="Assignment 15.1 – Linux Boot Process",
            description="Analyze the 5 stages of Linux boot and GRUB2 parameters.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Analyze the 5 stages of Linux boot and GRUB2 parameters.\n\nTasks:\n1. Explain BIOS and UEFI.\n2. Explain the GRUB bootloader.\n3. Understand kernel initialization.\n4. Understand initramfs.\n5. Explain systemd initialization.\n6. Draw the complete Linux boot sequence.\n7. Inspect installed kernel versions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_15_2",
            title="Assignment 15.2 – Kernel Module Management",
            description="Inspect loadable drivers, modprobe operations, and dmesg ring buffer.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Inspect loadable drivers, modprobe operations, and dmesg ring buffer.\n\nTasks:\n1. Display the running kernel version.\n2. List loaded kernel modules using lsmod.\n3. Inspect a module using modinfo.\n4. Explore modprobe.\n5. Inspect kernel messages using dmesg.\n6. Identify the modules loaded during boot.\n7. Explain the difference between kernel modules and applications.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_15_3",
            title="Assignment 15.3 – Boot Troubleshooting",
            description="A Linux machine fails to boot after a kernel update.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A Linux machine fails to boot after a kernel update.\n\nTasks:\n1. Explain possible boot failure reasons.\n2. Understand GRUB recovery options.\n3. Inspect boot logs.\n4. Identify the kernel version.\n5. Explore recovery mode.\n6. Explain how to recover from a failed kernel update.\n7. Document the recovery procedure.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_16_1",
            title="Assignment 16.1 – Bash Fundamentals",
            description="Write foundational Bash scripts with conditionals, loops and functions.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Write foundational Bash scripts with conditionals, loops and functions.\n\nTasks:\n1. Create your first Bash script.\n2. Use variables.\n3. Accept user input.\n4. Use command-line arguments.\n5. Implement if, else and elif.\n6. Implement for and while loops.\n7. Create and call Bash functions.\n8. Execute scripts with correct permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="medium",
            status="published"
        ),
        models.Assignment(
            id="asgn_16_2",
            title="Assignment 16.2 – Linux Automation Scripts",
            description="Build 7 production automation scripts for systems administration.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Build 7 production automation scripts for systems administration.\n\nTasks:\n1. User creation script.\n2. File and directory backup script.\n3. Disk usage monitoring script.\n4. CPU and memory monitoring script.\n5. Service status checker.\n6. Log cleanup script.\n7. User account report generator.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="asgn_16_3",
            title="Assignment 16.3 – Advanced Bash Scripting",
            description="Incorporate defensive standards: set -euo pipefail, traps, and logging.",
            instructions="Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Incorporate defensive standards: set -euo pipefail, traps, and logging.\n\nTasks:\n1. Implement error handling.\n2. Use exit codes.\n3. Implement command validation.\n4. Create reusable functions.\n5. Implement logging.\n6. Accept input files as arguments.\n7. Generate reports.\n8. Automate at least three Linux administration tasks.\n\nMandatory Deliverables in GitHub repository:\n1. README.md – Assignment explanation.\n2. commands.md – Commands used.\n3. output.txt – Actual command output.\n4. screenshots/ – Practical evidence.\n5. troubleshooting.md – Errors encountered and solutions.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=100,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="proj_1",
            title="Capstone Project: Project 1: Linux Server Setup",
            description="Configure a complete application server from scratch",
            instructions="Capstone Objective: Configure a complete application server from scratch\n\nTechnical Scope: Users & Sudoers, Nginx, Python virtual environment, UFW firewall, SSH hardening with Ed25519.\n\nDeliverables:\n• Server setup automation script\n• System architecture diagram\n• README.md verification guide\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=200,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="proj_2",
            title="Capstone Project: Project 2: Server Monitoring",
            description="Automate CPU, memory, disk and service monitoring",
            instructions="Capstone Objective: Automate CPU, memory, disk and service monitoring\n\nTechnical Scope: Cron-scheduled monitoring engine, threshold alerting, syslog logging, top resource triage.\n\nDeliverables:\n• health_check.sh script\n• Sample execution log\n• Alert threshold configuration\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=200,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="proj_3",
            title="Capstone Project: Project 3: Backup & Recovery",
            description="Build an automated backup and restore solution",
            instructions="Capstone Objective: Build an automated backup and restore solution\n\nTechnical Scope: Tarball compression, differential rsync to remote target, retention cleanup, disaster recovery test.\n\nDeliverables:\n• backup.sh script\n• restore.sh test script\n• Retention pruning verification log\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=200,
            difficulty="hard",
            status="published"
        ),
        models.Assignment(
            id="proj_4",
            title="Capstone Project: Project 4: Production Troubleshooting",
            description="Diagnose and fix simulated Linux server failures",
            instructions="Capstone Objective: Diagnose and fix simulated Linux server failures\n\nTechnical Scope: Root filesystem 100% full, systemd crash loops, SSH lockouts, broken permissions.\n\nDeliverables:\n• Incident postmortem report\n• Root cause analysis (RCA)\n• Fix commands & output.txt\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
            course_id="c1",
            trainer_id="u2",
            start_date=now - datetime.timedelta(days=5),
            deadline=now + datetime.timedelta(days=15),
            max_marks=200,
            difficulty="hard",
            status="published"
        ),
    ]
    db.add_all(assignments)
    db.commit()

    # 7. Submissions & Grading
    sub1 = models.Submission(
        id="s1",
        assignment_id="asgn_1_1",
        student_id="u1",
        github_url="https://github.com/sarah/cicd-pipeline",
        comments="Configured matrix tests and lint checks.",
        status="under_review",
        submitted_at=now - datetime.timedelta(days=2)
    )
    sub2 = models.Submission(
        id="s2",
        assignment_id="asgn_1_2",
        student_id="u1",
        github_url="https://github.com/sarah/docker-multiservice",
        comments="All containers start properly via compose.",
        status="graded",
        submitted_at=now - datetime.timedelta(days=3)
    )
    db.add_all([sub1, sub2])
    db.commit()

    grade2 = models.Grade(
        id="g1",
        submission_id="s2",
        graded_by="u2",
        marks=92.0,
        max_marks=100.0
    )
    fb2 = models.Feedback(
        id="fb1",
        submission_id="s2",
        trainer_id="u2",
        comments="Excellent compose architecture and minimal image sizes!"
    )
    db.add_all([grade2, fb2])
    db.commit()

    # 8. Tasks
    tasks = [
        models.Task(id="t1", title="Complete Linux exercises", user_id="u1", status="published", priority="high", due_date=now + datetime.timedelta(days=5), completion_percentage=60.0),
        models.Task(id="t2", title="Study AWS IAM policy syntax", user_id="u1", status="todo", priority="medium", due_date=now + datetime.timedelta(days=7), completion_percentage=0.0),
        models.Task(id="t3", title="Set up local Kubernetes cluster", user_id="u1", status="published", priority="high", due_date=now - datetime.timedelta(days=2), completion_percentage=100.0),
    ]
    db.add_all(tasks)
    db.commit()

    # 9. Blog Categories & Blogs
    b_cat = models.BlogCategory(id="Docker", name="Docker", description="Containerization tutorials")
    db.add(b_cat)
    db.commit()

    blog1 = models.Blog(
        id="b1",
        title="Docker Multi-Stage Builds: Optimize Your Images by 80%",
        excerpt="Learn how to dramatically reduce Docker image sizes using multi-stage builds for fast deployments.",
        content="# Multi-Stage Docker Builds\n\nBuild production containers with minimal footprints.\n\n```dockerfile\nFROM node:18-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:18-alpine AS production\nWORKDIR /app\nCOPY --from=builder /app/dist ./dist\nCMD [\"node\", \"dist/index.js\"]\n```",
        author_id="u2",
        category="Docker",
        reading_time=8,
        is_published=True,
        is_featured=True,
        likes_count=48,
        views_count=312
    )
    db.add(blog1)
    db.commit()

    # 10. Projects
    proj1 = models.Project(
        id="p1",
        title="Production-Ready Microservices on AWS",
        description="Scalable microservices running on EKS with Terraform IaC and Prometheus monitoring.",
        student_id="u1",
        trainer_id="u2",
        status="development",
        github_url="https://github.com/sarah/microservices-aws",
        tech_stack="Docker,Kubernetes,AWS,Terraform",
        completion_percentage=40.0
    )
    db.add(proj1)
    db.commit()

    # 11. Achievements
    achievements = [
        models.Achievement(id="ach1", title="First Steps", description="Complete your first lesson", icon="🎯", xp_reward=50),
        models.Achievement(id="ach2", title="Consistent Learner", description="Maintain a 7-day learning streak", icon="🔥", xp_reward=200),
        models.Achievement(id="ach3", title="Code Warrior", description="Submit 5 assignments", icon="⚔️", xp_reward=300),
        models.Achievement(id="ach4", title="Docker Master", description="Complete the Docker module", icon="🐳", xp_reward=400),
    ]
    db.add_all(achievements)
    db.commit()

    # 12. Notifications
    notifs = [
        models.Notification(id="n1", user_id="u1", title="New Assignment Published", message="Mark Chen published 'Set Up a CI/CD Pipeline'", type="assignment", is_read=False),
        models.Notification(id="n2", user_id="u1", title="Assignment Graded", message="Your Docker assignment scored 92/100!", type="grade", is_read=False),
    ]
    db.add_all(notifs)
    db.commit()

    print("LearnHub database seed completed successfully!")
    db.close()

if __name__ == "__main__":
    seed_database()

