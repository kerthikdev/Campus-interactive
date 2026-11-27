import { devopsCourses } from './devopsCourses';
// Production Data Layer for OrivianCampus Platform
// Contains 100% verified, production-ready curriculum, assignments, and system resources.
import type {
  User, Course, Assignment, Submission, Task, Blog, BlogComment,
  Project, Notification, CalendarEvent, Achievement, CourseEnrollment,
} from '../types';
import { linuxSyllabusModules } from './linuxSyllabusData';


// ─── USERS ───────────────────────────────────────────────────────────────────
export const mockUsers: User[] = [
  {
    id: 'u1',
    name: 'Sarah Johnson',
    email: 'sarah@learnhub.dev',
    role: 'student',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    bio: 'Aspiring DevOps engineer passionate about cloud technologies.',
    skills: ['Linux', 'Git', 'Docker', 'AWS Basics'],
    xp: 0,
    streak: 0,
    joinedAt: '2024-01-15',
    isActive: true,
  },
  {
    id: 'u2',
    name: 'Mark Chen',
    email: 'mark@learnhub.dev',
    role: 'trainer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mark',
    bio: 'Senior DevOps Engineer with 8 years of experience in AWS and Kubernetes.',
    skills: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD', 'Docker'],
    xp: 15200,
    streak: 42,
    joinedAt: '2023-06-01',
    isActive: true,
  },
  {
    id: 'u3',
    name: 'Admin User',
    email: 'admin@learnhub.dev',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    bio: 'Platform administrator.',
    skills: [],
    xp: 0,
    streak: 0,
    joinedAt: '2023-01-01',
    isActive: true,
  },
  {
    id: 'u4',
    name: 'Priya Sharma',
    email: 'priya@learnhub.dev',
    role: 'student',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
    bio: 'Full-stack developer transitioning to DevOps.',
    skills: ['Python', 'Linux', 'Git'],
    xp: 1820,
    streak: 3,
    joinedAt: '2024-02-10',
    isActive: true,
  },
  {
    id: 'u5',
    name: 'Alex Rivera',
    email: 'alex@learnhub.dev',
    role: 'student',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    bio: 'Cloud enthusiast and open-source contributor.',
    skills: ['AWS', 'Docker', 'Python'],
    xp: 3100,
    streak: 15,
    joinedAt: '2024-01-20',
    isActive: true,
  },
  {
    id: 'u6',
    name: 'Lisa Park',
    email: 'lisa@learnhub.dev',
    role: 'trainer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisa',
    bio: 'Platform engineering expert and technical writer.',
    skills: ['Python', 'Kubernetes', 'Monitoring', 'SRE'],
    xp: 9800,
    streak: 28,
    joinedAt: '2023-08-15',
    isActive: true,
  },
];

// ─── COURSES ─────────────────────────────────────────────────────────────────
export const mockCourses: Course[] = [
  {
    "id": "c1",
    "title": "Linux",
    "description": "Production-grade mastery of all 16 Linux management disciplines for DevOps & Cloud Engineers. Covers user/group governance, storage & LVM, systemd services, network security, kernel/boot parameters, and defensive Bash scripting.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "24 hours",
    "category": "Linux",
    "level": "intermediate",
    "enrolledCount": 3,
    "completionRate": 0,
    "tags": [
      "Linux",
      "DevOps",
      "SysAdmin",
      "Bash",
      "Systemd",
      "LVM",
      "Security",
      "Networking"
    ],
    "createdAt": "2024-01-10",
    "isPublished": true,
    "modules": linuxSyllabusModules
  },
  ...devopsCourses
];

// ─── ASSIGNMENTS ─────────────────────────────────────────────────────────────
export const mockAssignments: Assignment[] = [
  {
    "id": "asgn_1_1",
    "title": "Assignment 1.1 \u2013 Company User Management",
    "description": "You are a Linux administrator responsible for managing employee accounts.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: You are a Linux administrator responsible for managing employee accounts.\n\nTasks:\n1. Create users: developer1, developer2, tester1, admin1.\n2. Create groups: developers, testers, admins.\n3. Assign users to their respective groups.\n4. Set passwords for all users.\n5. Display all users and groups.\n6. Verify group memberships.\n7. Delete tester1 and recreate the account.\n8. Explain the difference between useradd, usermod and userdel.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-02",
    "deadline": "2026-11-04",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_1_1",
        "name": "assignment-1.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_1_2",
    "title": "Assignment 1.2 \u2013 User Security Management",
    "description": "Audit system credentials and configure password aging rules.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit system credentials and configure password aging rules.\n\nTasks:\n1. Inspect /etc/passwd.\n2. Inspect /etc/shadow using sudo.\n3. Inspect /etc/group.\n4. Configure password expiration for developer1.\n5. Set password minimum and maximum age.\n6. Lock developer2 account.\n7. Unlock developer2 account.\n8. Configure sudo access for admin1.\n9. Verify sudo permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-02",
    "deadline": "2026-11-04",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_1_2",
        "name": "assignment-1.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_1_3",
    "title": "Assignment 1.3 \u2013 Troubleshooting",
    "description": "A developer reports that they cannot access a shared directory.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A developer reports that they cannot access a shared directory.\n\nTasks:\n1. Identify the user's groups.\n2. Check directory ownership.\n3. Identify the permission issue.\n4. Correct the group membership.\n5. Correct the directory permissions.\n6. Verify the developer can access the directory.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-03",
    "deadline": "2026-11-05",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_1_3",
        "name": "assignment-1.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_2_1",
    "title": "Assignment 2.1 \u2013 Project Directory Creation",
    "description": "Create a directory structure for a software development company.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Create a directory structure for a software development company.\n\nTasks:\n1. Create a directory named company.\n2. Create developers, testers, devops and shared directories.\n3. Create five files inside each directory.\n4. Copy files between directories.\n5. Move files to different locations.\n6. Rename files.\n7. Delete unnecessary files.\n8. Display the complete directory structure.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-04",
    "deadline": "2026-11-06",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_2_1",
        "name": "assignment-2.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_2_2",
    "title": "Assignment 2.2 \u2013 Linux File System Exploration",
    "description": "Investigate Linux directory hierarchy and identify critical files.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Investigate Linux directory hierarchy and identify critical files.\n\nTasks:\n1. Explore /etc, /var, /home, /tmp, /usr, /opt and /root.\n2. Identify the purpose of each directory.\n3. Find configuration files inside /etc.\n4. Identify log files inside /var/log.\n5. Explore /proc and /sys.\n6. Find files larger than 10 MB.\n7. Find files modified within the last 24 hours.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-05",
    "deadline": "2026-11-07",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_2_2",
        "name": "assignment-2.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_2_3",
    "title": "Assignment 2.3 \u2013 Links & File Attributes",
    "description": "Experiment with hard/soft links and immutable attributes.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Experiment with hard/soft links and immutable attributes.\n\nTasks:\n1. Create a sample file.\n2. Create a hard link.\n3. Create a symbolic link.\n4. Compare both links.\n5. Delete the original file and observe what happens.\n6. Use lsattr to inspect file attributes.\n7. Apply the immutable attribute using chattr.\n8. Try modifying and deleting the file.\n9. Remove the immutable attribute.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-06",
    "deadline": "2026-11-08",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_2_3",
        "name": "assignment-2.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_3_1",
    "title": "Assignment 3.1 \u2013 Permission Configuration",
    "description": "Configure file access controls across development teams.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Configure file access controls across development teams.\n\nTasks:\n1. Create three users: dev1, dev2, tester1.\n2. Create a shared directory.\n3. Configure ownership using chown.\n4. Configure groups using chgrp.\n5. Apply permissions using chmod.\n6. Test read, write and execute access.\n7. Compare symbolic and numeric permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-07",
    "deadline": "2026-11-09",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_3_1",
        "name": "assignment-3.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_3_2",
    "title": "Assignment 3.2 \u2013 Advanced Permissions",
    "description": "Configure granular multi-user permissions with POSIX ACLs.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Configure granular multi-user permissions with POSIX ACLs.\n\nTasks:\n1. Create files with different default permissions.\n2. Configure umask.\n3. Apply ACL permissions using setfacl.\n4. Inspect ACLs using getfacl.\n5. Give one user read-only access.\n6. Give another user read/write access.\n7. Remove ACL permissions.\n8. Verify the final access permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-07",
    "deadline": "2026-11-09",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_3_2",
        "name": "assignment-3.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_3_3",
    "title": "Assignment 3.3 \u2013 Permission Troubleshooting",
    "description": "A deployment script is failing with 'Permission denied'.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A deployment script is failing with 'Permission denied'.\n\nTasks:\n1. Identify the script owner.\n2. Check file permissions.\n3. Check directory permissions.\n4. Verify group membership.\n5. Identify the incorrect permission.\n6. Fix the problem.\n7. Execute the script successfully.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-09",
    "deadline": "2026-11-11",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_3_3",
        "name": "assignment-3.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_4_1",
    "title": "Assignment 4.1 \u2013 Process Monitoring",
    "description": "Monitor active system processes and isolate high-resource consumers.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Monitor active system processes and isolate high-resource consumers.\n\nTasks:\n1. Display running processes using ps.\n2. Monitor processes using top.\n3. Install and use htop.\n4. Find the process ID of a running application.\n5. Identify the highest CPU-consuming process.\n6. Identify the highest memory-consuming process.\n7. Display processes belonging to a specific user.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-10",
    "deadline": "2026-11-12",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_4_1",
        "name": "assignment-4.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_4_2",
    "title": "Assignment 4.2 \u2013 Process Control",
    "description": "Manage job states, background workers, and signals.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Manage job states, background workers, and signals.\n\nTasks:\n1. Start five background processes.\n2. Display background jobs.\n3. Move a job to the foreground.\n4. Move a running job to the background.\n5. Terminate a process using kill.\n6. Terminate processes using killall.\n7. Experiment with SIGTERM and SIGKILL.\n8. Change process priority using nice.\n9. Modify priority using renice.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-10",
    "deadline": "2026-11-12",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_4_2",
        "name": "assignment-4.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_4_3",
    "title": "Assignment 4.3 \u2013 Process Troubleshooting",
    "description": "A Linux server is becoming slow because an application is consuming excessive CPU.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A Linux server is becoming slow because an application is consuming excessive CPU.\n\nTasks:\n1. Identify the problematic process.\n2. Find its PID.\n3. Monitor CPU and memory consumption.\n4. Check its process priority.\n5. Change its priority.\n6. Terminate the process safely if necessary.\n7. Document the issue and resolution.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-10",
    "deadline": "2026-11-12",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_4_3",
        "name": "assignment-4.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_5_1",
    "title": "Assignment 5.1 \u2013 APT Package Management",
    "description": "Administer production packages and repositories on Ubuntu.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Administer production packages and repositories on Ubuntu.\n\nTasks:\n1. Update package repositories.\n2. Install Nginx.\n3. Install Git, Curl, Wget and Htop.\n4. List installed packages.\n5. Find package information.\n6. Upgrade installed packages.\n7. Remove a package.\n8. Inspect package dependencies using apt and dpkg.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-11",
    "deadline": "2026-11-13",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_5_1",
        "name": "assignment-5.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_5_2",
    "title": "Assignment 5.2 \u2013 Multiple Package Managers",
    "description": "Compare Linux package managers and language toolchains.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Compare Linux package managers and language toolchains.\n\nTasks:\n1. Research the differences between APT, DNF, YUM and RPM.\n2. Install Python packages using pip in a virtual environment.\n3. Install Node.js packages using npm.\n4. Display installed Python packages.\n5. Display installed Node.js packages.\n6. Remove an installed package.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-11",
    "deadline": "2026-11-13",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_5_2",
        "name": "assignment-5.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_5_3",
    "title": "Assignment 5.3 \u2013 Package Troubleshooting",
    "description": "An application installation fails because of dependency issues.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: An application installation fails because of dependency issues.\n\nTasks:\n1. Inspect the package error.\n2. Identify missing dependencies.\n3. Check repository configuration.\n4. Repair broken package dependencies where applicable.\n5. Retry the installation.\n6. Verify the application installation.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-11",
    "deadline": "2026-11-13",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_5_3",
        "name": "assignment-5.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_6_1",
    "title": "Assignment 6.1 \u2013 Disk Monitoring",
    "description": "Monitor block devices, filesystem saturation, and folder sizes.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Monitor block devices, filesystem saturation, and folder sizes.\n\nTasks:\n1. Display available disks using lsblk.\n2. Check filesystem usage using df -h.\n3. Check directory usage using du -sh.\n4. Identify the largest directories.\n5. Check mounted filesystems.\n6. Identify filesystem types.\n7. Generate a disk usage report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-12",
    "deadline": "2026-11-14",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_6_1",
        "name": "assignment-6.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_6_2",
    "title": "Assignment 6.2 \u2013 Partition & Filesystem Management",
    "description": "Attach disposable disk, partition, format and mount persistently.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Attach disposable disk, partition, format and mount persistently.\n\nTasks:\n1. Attach a disposable virtual disk.\n2. Inspect the disk using fdisk -l.\n3. Create a partition.\n4. Format the partition using ext4.\n5. Create a mount directory.\n6. Mount the partition.\n7. Create files inside the mounted filesystem.\n8. Unmount the filesystem.\n9. Configure persistent mounting using /etc/fstab in the disposable VM.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-12",
    "deadline": "2026-11-14",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_6_2",
        "name": "assignment-6.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_6_3",
    "title": "Assignment 6.3 \u2013 Advanced Storage (LVM & RAID)",
    "description": "Build an LVM storage pool and compare RAID architectures.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Build an LVM storage pool and compare RAID architectures.\n\nTasks:\n1. Explain the difference between ext4 and XFS.\n2. Create a physical volume using LVM.\n3. Create a volume group.\n4. Create a logical volume.\n5. Format and mount the logical volume.\n6. Extend the logical volume.\n7. Explore RAID 0, RAID 1, RAID 5, RAID 6 and RAID 10.\n8. Explain the differences between LVM and RAID.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-12",
    "deadline": "2026-11-14",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_6_3",
        "name": "assignment-6.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_7_1",
    "title": "Assignment 7.1 \u2013 Network Inspection",
    "description": "Audit network interfaces, gateways, and DNS resolvers.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit network interfaces, gateways, and DNS resolvers.\n\nTasks:\n1. Display IP addresses using ip addr.\n2. Display network interfaces.\n3. Display routing information.\n4. Identify the default gateway.\n5. Inspect DNS configuration.\n6. Check connectivity using ping.\n7. Trace network routes using traceroute.\n8. Resolve domain names using dig.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-13",
    "deadline": "2026-11-15",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_7_1",
        "name": "assignment-7.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_7_2",
    "title": "Assignment 7.2 \u2013 Network Configuration",
    "description": "Explore Netplan and configure static vs dynamic addressing.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Explore Netplan and configure static vs dynamic addressing.\n\nTasks:\n1. Identify the network configuration method used by Ubuntu.\n2. Explore Netplan configuration.\n3. Configure a static IP in a disposable VM or isolated lab.\n4. Configure DNS servers.\n5. Inspect the routing table.\n6. Verify network connectivity.\n7. Explain the difference between DHCP and static IP.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-13",
    "deadline": "2026-11-15",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_7_2",
        "name": "assignment-7.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_7_3",
    "title": "Assignment 7.3 \u2013 Firewall & Network Troubleshooting",
    "description": "Lock down ports with UFW and diagnose connection drops.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Lock down ports with UFW and diagnose connection drops.\n\nTasks:\n1. Install UFW.\n2. Allow SSH traffic.\n3. Allow HTTP and HTTPS traffic.\n4. Block a test port.\n5. Inspect firewall rules.\n6. Test connectivity.\n7. Identify DNS resolution failures.\n8. Troubleshoot an unreachable application server.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-13",
    "deadline": "2026-11-15",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_7_3",
        "name": "assignment-7.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_8_1",
    "title": "Assignment 8.1 \u2013 Service Administration",
    "description": "Administer web servers and systemd service states.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Administer web servers and systemd service states.\n\nTasks:\n1. Install Nginx.\n2. Start Nginx using systemctl.\n3. Stop Nginx.\n4. Restart Nginx.\n5. Reload Nginx.\n6. Enable Nginx at boot.\n7. Disable Nginx at boot.\n8. List active services.\n9. Inspect Nginx service status.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-16",
    "deadline": "2026-11-18",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_8_1",
        "name": "assignment-8.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_8_2",
    "title": "Assignment 8.2 \u2013 Custom Systemd Service",
    "description": "Wrap a custom Python background application into a systemd service unit.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Wrap a custom Python background application into a systemd service unit.\n\nTasks:\n1. Create a Python application.\n2. Create a systemd service file.\n3. Configure the application to run as a service.\n4. Start the service.\n5. Enable the service at boot.\n6. Inspect its status.\n7. Stop and restart the service.\n8. View service logs.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-16",
    "deadline": "2026-11-18",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_8_2",
        "name": "assignment-8.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_8_3",
    "title": "Assignment 8.3 \u2013 Service Troubleshooting",
    "description": "An application service fails to start during deployment.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: An application service fails to start during deployment.\n\nTasks:\n1. Inspect service status.\n2. Inspect systemd logs.\n3. Identify the configuration problem.\n4. Fix the service file.\n5. Reload systemd.\n6. Restart the service.\n7. Verify application availability.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-16",
    "deadline": "2026-11-18",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_8_3",
        "name": "assignment-8.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_9_1",
    "title": "Assignment 9.1 \u2013 Linux Log Exploration",
    "description": "Navigate /var/log, stream live events, and filter text patterns.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Navigate /var/log, stream live events, and filter text patterns.\n\nTasks:\n1. Explore /var/log.\n2. Identify system logs.\n3. Identify authentication logs.\n4. Identify application logs.\n5. Read logs using cat, less and tail.\n6. Search logs using grep.\n7. Monitor logs continuously using tail -f.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-16",
    "deadline": "2026-11-18",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_9_1",
        "name": "assignment-9.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_9_2",
    "title": "Assignment 9.2 \u2013 Journal Management",
    "description": "Query binary journald logs, filter by service and boot times.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Query binary journald logs, filter by service and boot times.\n\nTasks:\n1. Display system journal entries.\n2. Display logs for Nginx.\n3. Filter logs by time.\n4. Display recent boot logs.\n5. Inspect kernel logs using dmesg.\n6. Identify failed services.\n7. Find authentication failures.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-16",
    "deadline": "2026-11-18",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_9_2",
        "name": "assignment-9.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_9_3",
    "title": "Assignment 9.3 \u2013 Log Troubleshooting",
    "description": "An application is returning HTTP 500 errors in production.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: An application is returning HTTP 500 errors in production.\n\nTasks:\n1. Inspect application logs.\n2. Inspect Nginx error logs.\n3. Identify the timestamp of the error.\n4. Find repeated errors.\n5. Identify the root cause from the available evidence.\n6. Fix the issue.\n7. Configure log rotation.\n8. Prepare an incident report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-16",
    "deadline": "2026-11-18",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_9_3",
        "name": "assignment-9.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_10_1",
    "title": "Assignment 10.1 \u2013 Backup Creation",
    "description": "Create versioned archives with tar and gzip.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Create versioned archives with tar and gzip.\n\nTasks:\n1. Create a sample project directory.\n2. Create a compressed backup using tar.\n3. Compress files using gzip.\n4. Extract backup files.\n5. Verify backup contents.\n6. Create date-based backup filenames.\n7. Maintain multiple backup versions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-17",
    "deadline": "2026-11-19",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_10_1",
        "name": "assignment-10.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_10_2",
    "title": "Assignment 10.2 \u2013 Backup Automation",
    "description": "Develop an automated Bash backup engine with verification and retention.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Develop an automated Bash backup engine with verification and retention.\n\nTasks:\n1. Write a Bash backup script.\n2. Automate directory backups.\n3. Implement incremental backup concepts.\n4. Configure backup logging.\n5. Add error handling.\n6. Verify backup integrity.\n7. Restore a deleted file.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-17",
    "deadline": "2026-11-19",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_10_2",
        "name": "assignment-10.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_10_3",
    "title": "Assignment 10.3 \u2013 Remote Backup",
    "description": "Implement offsite remote replication using SSH, SCP and Rsync.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Implement offsite remote replication using SSH, SCP and Rsync.\n\nTasks:\n1. Configure SSH connectivity between two lab machines.\n2. Copy files using scp.\n3. Transfer directories using rsync.\n4. Explore SFTP.\n5. Configure a remote backup destination.\n6. Test restoration from the remote server.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-17",
    "deadline": "2026-11-19",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_10_3",
        "name": "assignment-10.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_11_1",
    "title": "Assignment 11.1 \u2013 SSH Security",
    "description": "Harden OpenSSH daemon and configure Ed25519 public-key auth.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Harden OpenSSH daemon and configure Ed25519 public-key auth.\n\nTasks:\n1. Install and inspect SSH.\n2. Generate an SSH key pair.\n3. Configure public-key authentication.\n4. Connect to a remote server.\n5. Inspect SSH configuration.\n6. Configure appropriate SSH access restrictions.\n7. Verify that key-based login works.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-18",
    "deadline": "2026-11-20",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_11_1",
        "name": "assignment-11.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_11_2",
    "title": "Assignment 11.2 \u2013 Linux Firewall Security",
    "description": "Audit open sockets with ss and configure ingress security perimeter.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit open sockets with ss and configure ingress security perimeter.\n\nTasks:\n1. Configure UFW.\n2. Allow only required ports.\n3. Inspect listening ports using ss.\n4. Identify exposed services.\n5. Configure firewall rules.\n6. Verify allowed and blocked connectivity.\n7. Document security rules.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-18",
    "deadline": "2026-11-20",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_11_2",
        "name": "assignment-11.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_11_3",
    "title": "Assignment 11.3 \u2013 Advanced Security (Fail2ban & MAC)",
    "description": "Mitigate brute force attacks with Fail2ban and explore AppArmor.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Mitigate brute force attacks with Fail2ban and explore AppArmor.\n\nTasks:\n1. Install Fail2ban.\n2. Inspect Fail2ban status.\n3. Understand SSH brute-force protection.\n4. Explore AppArmor profiles.\n5. Understand SELinux concepts and security contexts.\n6. Inspect authentication logs.\n7. Prepare a Linux security audit report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-18",
    "deadline": "2026-11-20",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_11_3",
        "name": "assignment-11.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_12_1",
    "title": "Assignment 12.1 \u2013 Environment Variables",
    "description": "Manage local vs exported environment variables.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Manage local vs exported environment variables.\n\nTasks:\n1. Create five environment variables.\n2. Export variables.\n3. Display variables using printenv.\n4. Inspect variables using env.\n5. Access variables inside a Bash script.\n6. Unset environment variables.\n7. Explain the difference between local and exported variables.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-18",
    "deadline": "2026-11-20",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_12_1",
        "name": "assignment-12.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_12_2",
    "title": "Assignment 12.2 \u2013 Environment Configuration",
    "description": "Configure user shell profiles (.bashrc, .profile) and system PATH.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Configure user shell profiles (.bashrc, .profile) and system PATH.\n\nTasks:\n1. Explore .bashrc.\n2. Explore .profile.\n3. Configure a custom PATH.\n4. Create user-level environment variables.\n5. Understand system-wide environment variables.\n6. Configure application-specific environment variables.\n7. Verify environment persistence across login sessions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-18",
    "deadline": "2026-11-20",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_12_2",
        "name": "assignment-12.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_12_3",
    "title": "Assignment 12.3 \u2013 Environment Troubleshooting",
    "description": "A deployment script cannot find the Python executable.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A deployment script cannot find the Python executable.\n\nTasks:\n1. Inspect PATH.\n2. Identify the Python installation path.\n3. Correct PATH configuration.\n4. Verify command availability.\n5. Configure the environment correctly.\n6. Test the deployment script.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-18",
    "deadline": "2026-11-20",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_12_3",
        "name": "assignment-12.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_13_1",
    "title": "Assignment 13.1 \u2013 Cron Scheduling",
    "description": "Automate recurring maintenance routines with crontab.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Automate recurring maintenance routines with crontab.\n\nTasks:\n1. Display current cron jobs.\n2. Create a cron job that runs every minute.\n3. Create a job that runs every day.\n4. Create a job that runs every Sunday.\n5. Schedule a daily backup at 11 PM.\n6. Remove an existing cron job.\n7. Inspect cron execution logs.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-17",
    "deadline": "2026-11-19",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_13_1",
        "name": "assignment-13.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_13_2",
    "title": "Assignment 13.2 \u2013 At & Batch Scheduling",
    "description": "Schedule one-off asynchronous execution with at and batch.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Schedule one-off asynchronous execution with at and batch.\n\nTasks:\n1. Schedule a one-time task using at.\n2. List pending jobs.\n3. Remove a scheduled job.\n4. Explore batch scheduling.\n5. Compare cron, at and batch.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-17",
    "deadline": "2026-11-19",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_13_2",
        "name": "assignment-13.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_13_3",
    "title": "Assignment 13.3 \u2013 Cron Troubleshooting",
    "description": "A scheduled backup script works manually but not through cron.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A scheduled backup script works manually but not through cron.\n\nTasks:\n1. Inspect the cron configuration.\n2. Verify script permissions.\n3. Inspect environment variables.\n4. Configure absolute paths.\n5. Check cron logs.\n6. Fix the scheduling issue.\n7. Verify successful execution.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-17",
    "deadline": "2026-11-19",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_13_3",
        "name": "assignment-13.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_14_1",
    "title": "Assignment 14.1 \u2013 CPU Monitoring",
    "description": "Audit CPU utilization, load averages, and multi-core metrics.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Audit CPU utilization, load averages, and multi-core metrics.\n\nTasks:\n1. Check system uptime.\n2. Inspect load average.\n3. Monitor CPU usage using top.\n4. Inspect CPU information.\n5. Use mpstat.\n6. Identify CPU-intensive processes.\n7. Generate a CPU monitoring report.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-19",
    "deadline": "2026-11-21",
    "maxMarks": 100,
    "difficulty": "easy",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_14_1",
        "name": "assignment-14.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_14_2",
    "title": "Assignment 14.2 \u2013 Memory & Disk Performance",
    "description": "Detect memory starvation, swap thrashing, and disk I/O bottlenecks.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Detect memory starvation, swap thrashing, and disk I/O bottlenecks.\n\nTasks:\n1. Inspect memory using free -h.\n2. Monitor memory using vmstat.\n3. Inspect swap usage.\n4. Check disk usage.\n5. Monitor disk I/O using iostat.\n6. Understand disk utilization and I/O wait.\n7. Identify performance bottlenecks.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-19",
    "deadline": "2026-11-21",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_14_2",
        "name": "assignment-14.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_14_3",
    "title": "Assignment 14.3 \u2013 Performance Troubleshooting",
    "description": "A Linux application server is responding slowly.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A Linux application server is responding slowly.\n\nTasks:\n1. Check CPU utilization.\n2. Check memory utilization.\n3. Check disk I/O.\n4. Check network activity.\n5. Identify the bottleneck.\n6. Find the process responsible.\n7. Apply a corrective action.\n8. Compare system performance before and after the fix.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-19",
    "deadline": "2026-11-21",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_14_3",
        "name": "assignment-14.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_15_1",
    "title": "Assignment 15.1 \u2013 Linux Boot Process",
    "description": "Analyze the 5 stages of Linux boot and GRUB2 parameters.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Analyze the 5 stages of Linux boot and GRUB2 parameters.\n\nTasks:\n1. Explain BIOS and UEFI.\n2. Explain the GRUB bootloader.\n3. Understand kernel initialization.\n4. Understand initramfs.\n5. Explain systemd initialization.\n6. Draw the complete Linux boot sequence.\n7. Inspect installed kernel versions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-20",
    "deadline": "2026-11-22",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_15_1",
        "name": "assignment-15.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_15_2",
    "title": "Assignment 15.2 \u2013 Kernel Module Management",
    "description": "Inspect loadable drivers, modprobe operations, and dmesg ring buffer.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Inspect loadable drivers, modprobe operations, and dmesg ring buffer.\n\nTasks:\n1. Display the running kernel version.\n2. List loaded kernel modules using lsmod.\n3. Inspect a module using modinfo.\n4. Explore modprobe.\n5. Inspect kernel messages using dmesg.\n6. Identify the modules loaded during boot.\n7. Explain the difference between kernel modules and applications.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-20",
    "deadline": "2026-11-22",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_15_2",
        "name": "assignment-15.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_15_3",
    "title": "Assignment 15.3 \u2013 Boot Troubleshooting",
    "description": "A Linux machine fails to boot after a kernel update.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: A Linux machine fails to boot after a kernel update.\n\nTasks:\n1. Explain possible boot failure reasons.\n2. Understand GRUB recovery options.\n3. Inspect boot logs.\n4. Identify the kernel version.\n5. Explore recovery mode.\n6. Explain how to recover from a failed kernel update.\n7. Document the recovery procedure.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-20",
    "deadline": "2026-11-22",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_15_3",
        "name": "assignment-15.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_16_1",
    "title": "Assignment 16.1 \u2013 Bash Fundamentals",
    "description": "Write foundational Bash scripts with conditionals, loops and functions.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Write foundational Bash scripts with conditionals, loops and functions.\n\nTasks:\n1. Create your first Bash script.\n2. Use variables.\n3. Accept user input.\n4. Use command-line arguments.\n5. Implement if, else and elif.\n6. Implement for and while loops.\n7. Create and call Bash functions.\n8. Execute scripts with correct permissions.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-19",
    "deadline": "2026-11-21",
    "maxMarks": 100,
    "difficulty": "medium",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_16_1",
        "name": "assignment-16.1-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_16_2",
    "title": "Assignment 16.2 \u2013 Linux Automation Scripts",
    "description": "Build 7 production automation scripts for systems administration.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Build 7 production automation scripts for systems administration.\n\nTasks:\n1. User creation script.\n2. File and directory backup script.\n3. Disk usage monitoring script.\n4. CPU and memory monitoring script.\n5. Service status checker.\n6. Log cleanup script.\n7. User account report generator.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-19",
    "deadline": "2026-11-21",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_16_2",
        "name": "assignment-16.2-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "asgn_16_3",
    "title": "Assignment 16.3 \u2013 Advanced Bash Scripting",
    "description": "Incorporate defensive standards: set -euo pipefail, traps, and logging.",
    "instructions": "Student instruction: Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations.\n\nScenario: Incorporate defensive standards: set -euo pipefail, traps, and logging.\n\nTasks:\n1. Implement error handling.\n2. Use exit codes.\n3. Implement command validation.\n4. Create reusable functions.\n5. Implement logging.\n6. Accept input files as arguments.\n7. Generate reports.\n8. Automate at least three Linux administration tasks.\n\nMandatory Deliverables in GitHub repository:\n1. README.md \u2013 Assignment explanation.\n2. commands.md \u2013 Commands used.\n3. output.txt \u2013 Actual command output.\n4. screenshots/ \u2013 Practical evidence.\n5. troubleshooting.md \u2013 Errors encountered and solutions.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2026-11-20",
    "deadline": "2026-11-22",
    "maxMarks": 100,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_asgn_16_3",
        "name": "assignment-16.3-guidelines.md",
        "type": "markdown",
        "url": "#",
        "size": "12 KB"
      }
    ],
    "evaluationCriteria": "Working demonstration in Ubuntu terminal (40%), Mandatory 5 deliverables in repo (README, commands, output, screenshots, troubleshooting) (40%), Technical explanation and error analysis (20%)",
    "createdAt": "2024-11-01",
    "submissionCount": 0
  },
  {
    "id": "proj_1",
    "title": "Capstone Project: Project 1: Linux Server Setup",
    "description": "Configure a complete application server from scratch",
    "instructions": "Capstone Objective: Configure a complete application server from scratch\n\nTechnical Scope: Users & Sudoers, Nginx, Python virtual environment, UFW firewall, SSH hardening with Ed25519.\n\nDeliverables:\n\u2022 Server setup automation script\n\u2022 System architecture diagram\n\u2022 README.md verification guide\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2024-11-15",
    "deadline": "2024-12-15",
    "maxMarks": 200,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_proj_1",
        "name": "capstone-architecture-spec.pdf",
        "type": "pdf",
        "url": "#",
        "size": "2.4 MB"
      }
    ],
    "evaluationCriteria": "Complete application server configuration (40%), Production monitoring and alert automation (30%), Automated backup and recovery verification (30%)",
    "createdAt": "2024-11-15",
    "submissionCount": 0
  },
  {
    "id": "proj_2",
    "title": "Capstone Project: Project 2: Server Monitoring",
    "description": "Automate CPU, memory, disk and service monitoring",
    "instructions": "Capstone Objective: Automate CPU, memory, disk and service monitoring\n\nTechnical Scope: Cron-scheduled monitoring engine, threshold alerting, syslog logging, top resource triage.\n\nDeliverables:\n\u2022 health_check.sh script\n\u2022 Sample execution log\n\u2022 Alert threshold configuration\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2024-11-15",
    "deadline": "2024-12-15",
    "maxMarks": 200,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_proj_2",
        "name": "capstone-architecture-spec.pdf",
        "type": "pdf",
        "url": "#",
        "size": "2.4 MB"
      }
    ],
    "evaluationCriteria": "Complete application server configuration (40%), Production monitoring and alert automation (30%), Automated backup and recovery verification (30%)",
    "createdAt": "2024-11-15",
    "submissionCount": 0
  },
  {
    "id": "proj_3",
    "title": "Capstone Project: Project 3: Backup & Recovery",
    "description": "Build an automated backup and restore solution",
    "instructions": "Capstone Objective: Build an automated backup and restore solution\n\nTechnical Scope: Tarball compression, differential rsync to remote target, retention cleanup, disaster recovery test.\n\nDeliverables:\n\u2022 backup.sh script\n\u2022 restore.sh test script\n\u2022 Retention pruning verification log\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2024-11-15",
    "deadline": "2024-12-15",
    "maxMarks": 200,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_proj_3",
        "name": "capstone-architecture-spec.pdf",
        "type": "pdf",
        "url": "#",
        "size": "2.4 MB"
      }
    ],
    "evaluationCriteria": "Complete application server configuration (40%), Production monitoring and alert automation (30%), Automated backup and recovery verification (30%)",
    "createdAt": "2024-11-15",
    "submissionCount": 0
  },
  {
    "id": "proj_4",
    "title": "Capstone Project: Project 4: Production Troubleshooting",
    "description": "Diagnose and fix simulated Linux server failures",
    "instructions": "Capstone Objective: Diagnose and fix simulated Linux server failures\n\nTechnical Scope: Root filesystem 100% full, systemd crash loops, SSH lockouts, broken permissions.\n\nDeliverables:\n\u2022 Incident postmortem report\n\u2022 Root cause analysis (RCA)\n\u2022 Fix commands & output.txt\n\nSubmission rule: Students must demonstrate the working result in Ubuntu, not just provide written answers.",
    "courseId": "c1",
    "courseName": "Module 1: Complete Linux System Administration & Management",
    "trainerId": "u2",
    "trainerName": "Mark Chen",
    "assignedTo": [
      "u1",
      "u4",
      "u5"
    ],
    "startDate": "2024-11-15",
    "deadline": "2024-12-15",
    "maxMarks": 200,
    "difficulty": "hard",
    "status": "published",
    "attachments": [
      {
        "id": "att_proj_4",
        "name": "capstone-architecture-spec.pdf",
        "type": "pdf",
        "url": "#",
        "size": "2.4 MB"
      }
    ],
    "evaluationCriteria": "Complete application server configuration (40%), Production monitoring and alert automation (30%), Automated backup and recovery verification (30%)",
    "createdAt": "2024-11-15",
    "submissionCount": 0
  }
];

// ─── SUBMISSIONS ──────────────────────────────────────────────────────────────
export const mockSubmissions: Submission[] = [];

// ─── TASKS ───────────────────────────────────────────────────────────────────
export const mockTasks: Task[] = [
  {
    "id": "t1",
    "title": "Linux Management Phase 1: Identity, Files, Permissions & Processes (Areas 1 - 4)",
    "description": "Complete core administrative commands and hands-on validation for Users, FHS, POSIX ACLs, and Process lifecycle.",
    "userId": "u1",
    "status": "todo",
    "priority": "high",
    "dueDate": "2024-11-10",
    "completionPercentage": 50,
    "subtasks": [
      {
        "id": "st1",
        "title": "1. User & Group Management (useradd, passwd, shadow, sudoers)",
        "isCompleted": false
      },
      {
        "id": "st2",
        "title": "2. File & Directory Management (FHS, hard/soft links, chattr)",
        "isCompleted": false
      },
      {
        "id": "st3",
        "title": "3. File Permission Management (chmod, chown, umask, POSIX ACLs)",
        "isCompleted": false
      },
      {
        "id": "st4",
        "title": "4. Process Management (ps, top, htop, kill signals, nice)",
        "isCompleted": false
      }
    ],
    "tags": [
      "linux",
      "sysadmin",
      "phase1"
    ],
    "createdAt": "2024-11-01"
  },
  {
    "id": "t2",
    "title": "Linux Management Phase 2: Packages, Storage, Networking & Services (Areas 5 - 8)",
    "description": "Configure package repositories, dynamic LVM storage volumes, network interfaces, and systemd daemons.",
    "userId": "u1",
    "status": "todo",
    "priority": "urgent",
    "dueDate": "2024-11-15",
    "completionPercentage": 0,
    "subtasks": [
      {
        "id": "st5",
        "title": "5. Package Management (apt/dpkg, dnf/rpm, pip/npm)",
        "isCompleted": false
      },
      {
        "id": "st6",
        "title": "6. Disk & Storage Management (fdisk, ext4/xfs, LVM PV/VG/LV, fstab)",
        "isCompleted": false
      },
      {
        "id": "st7",
        "title": "7. Network Management (ip, ss, routing, UFW firewall, dig)",
        "isCompleted": false
      },
      {
        "id": "st8",
        "title": "8. Service Management (systemctl, daemons, custom service units)",
        "isCompleted": false
      }
    ],
    "tags": [
      "storage",
      "networking",
      "systemd",
      "phase2"
    ],
    "createdAt": "2024-11-02"
  },
  {
    "id": "t3",
    "title": "Linux Management Phase 3: Logs, Backups, Security & Environment (Areas 9 - 12)",
    "description": "Implement journald log analysis, logrotate rules, rsync incremental backups, SSH hardening, and env vars.",
    "userId": "u1",
    "status": "todo",
    "priority": "high",
    "dueDate": "2024-11-20",
    "completionPercentage": 0,
    "subtasks": [
      {
        "id": "st9",
        "title": "9. Log Management (/var/log, journalctl, logrotate, dmesg)",
        "isCompleted": false
      },
      {
        "id": "st10",
        "title": "10. Storage & Backup Management (tar, gzip, rsync, retention pruning)",
        "isCompleted": false
      },
      {
        "id": "st11",
        "title": "11. Security Management (SSH hardening, ed25519, fail2ban)",
        "isCompleted": false
      },
      {
        "id": "st12",
        "title": "12. Environment & Variable Management (PATH, bashrc, /etc/environment)",
        "isCompleted": false
      }
    ],
    "tags": [
      "security",
      "backup",
      "logs",
      "phase3"
    ],
    "createdAt": "2024-11-03"
  },
  {
    "id": "t4",
    "title": "Linux Management Phase 4: Automation, Performance, Kernel & Scripting (Areas 13 - 16)",
    "description": "Build automated crontabs, profile system bottlenecks with sysstat, audit kernel boot, and write defensive Bash scripts.",
    "userId": "u1",
    "status": "todo",
    "priority": "medium",
    "dueDate": "2024-11-28",
    "completionPercentage": 0,
    "subtasks": [
      {
        "id": "st13",
        "title": "13. Job & Task Management (crontab, at, batch scheduling)",
        "isCompleted": false
      },
      {
        "id": "st14",
        "title": "14. Performance Management (uptime, mpstat, vmstat, iostat, iftop)",
        "isCompleted": false
      },
      {
        "id": "st15",
        "title": "15. Kernel & Boot Management (GRUB, initramfs, modprobe, sysctl)",
        "isCompleted": false
      },
      {
        "id": "st16",
        "title": "16. Shell & Script Management (defensive Bash, functions, traps)",
        "isCompleted": false
      }
    ],
    "tags": [
      "scripting",
      "performance",
      "kernel",
      "phase4"
    ],
    "createdAt": "2024-11-04"
  }
];

// ─── BLOGS ───────────────────────────────────────────────────────────────────
export const mockBlogs: Blog[] = [
  {
    id: 'b1',
    title: 'Docker Multi-Stage Builds: Optimize Your Images by 80%',
    excerpt: 'Learn how to dramatically reduce Docker image sizes using multi-stage builds, resulting in faster deployments and improved security.',
    content: `# Docker Multi-Stage Builds

Multi-stage builds are one of the most powerful features in Docker, allowing you to create lean production images.

## Why Multi-Stage Builds?

Traditional Docker images often include build tools, compilers, and test dependencies that aren't needed in production.

\`\`\`dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:18-alpine AS production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["node", "dist/index.js"]
\`\`\`

## Benefits

1. **Smaller image size** - Only production artifacts are included
2. **Better security** - No build tools in production
3. **Faster deployments** - Smaller images transfer faster
4. **Clean separation** - Build and runtime environments are distinct

## Real-World Example

A typical Node.js app without multi-stage builds might be **1.2GB**. With multi-stage builds, the same app can be **~150MB** — an **87% reduction**!`,
    authorId: 'u2',
    authorName: 'Mark Chen',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mark',
    category: 'Docker',
    tags: ['Docker', 'DevOps', 'CI/CD', 'Optimization'],
    readingTime: 8,
    publishedAt: '2024-11-04',
    isPublished: true,
    likes: 48,
    views: 312,
    isFeatured: true,
  },
  {
    id: 'b2',
    title: 'Understanding Kubernetes RBAC: A Practical Guide',
    excerpt: 'Kubernetes Role-Based Access Control can be intimidating. This guide breaks it down with real examples.',
    content: `# Kubernetes RBAC Guide

Role-Based Access Control (RBAC) in Kubernetes controls who can do what within your cluster.

## Core Concepts

- **Subjects**: Who (User, Group, ServiceAccount)
- **Resources**: What (pods, deployments, services)
- **Verbs**: Actions (get, list, create, delete)

\`\`\`yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: production
  name: pod-reader
rules:
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "watch", "list"]
\`\`\`

## Best Practices

1. Use least privilege principle
2. Prefer Roles over ClusterRoles when namespace-scoped
3. Use service accounts for applications`,
    authorId: 'u2',
    authorName: 'Mark Chen',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mark',
    category: 'Kubernetes',
    tags: ['Kubernetes', 'Security', 'RBAC', 'DevOps'],
    readingTime: 12,
    publishedAt: '2024-11-02',
    isPublished: true,
    likes: 63,
    views: 489,
    isFeatured: false,
  },
  {
    id: 'b3',
    title: 'Terraform State Management Best Practices',
    excerpt: 'Managing Terraform state properly is critical for team collaboration and infrastructure safety.',
    content: `# Terraform State Management

Terraform state is the source of truth for your infrastructure.

## Remote State with S3

\`\`\`hcl
terraform {
  backend "s3" {
    bucket         = "my-terraform-state"
    key            = "prod/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
}
\`\`\`

## State Locking

Always use DynamoDB for state locking to prevent concurrent modifications.

## Workspace Strategy

Use workspaces for environment separation:
- \`terraform workspace new dev\`
- \`terraform workspace new staging\`
- \`terraform workspace new prod\``,
    authorId: 'u6',
    authorName: 'Lisa Park',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisa',
    category: 'Terraform',
    tags: ['Terraform', 'IaC', 'AWS', 'DevOps'],
    readingTime: 10,
    publishedAt: '2024-11-01',
    isPublished: true,
    likes: 41,
    views: 267,
    isFeatured: false,
  },
  {
    id: 'b4',
    title: 'GitHub Actions: Building Production CI/CD Pipelines',
    excerpt: 'A step-by-step guide to creating robust, reusable GitHub Actions workflows for modern applications.',
    content: `# GitHub Actions CI/CD Pipeline

GitHub Actions provides native CI/CD integrated directly into your repository.

## Basic Workflow Structure

\`\`\`yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to production
        run: echo "Deploying..."
\`\`\`

## Reusable Workflows

Extract common patterns into reusable workflows for DRY pipelines.`,
    authorId: 'u2',
    authorName: 'Mark Chen',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mark',
    category: 'CI/CD',
    tags: ['GitHub Actions', 'CI/CD', 'DevOps', 'Automation'],
    readingTime: 15,
    publishedAt: '2024-10-28',
    isPublished: true,
    likes: 87,
    views: 743,
    isFeatured: true,
  },
  {
    id: 'b5',
    title: 'AWS Security Best Practices: IAM, VPC, and Beyond',
    excerpt: 'Comprehensive guide to securing your AWS infrastructure following the Well-Architected Framework.',
    content: `# AWS Security Best Practices

Security is a shared responsibility between AWS and you.

## IAM Best Practices

1. Enable MFA for root account
2. Use IAM roles, not users, for applications
3. Apply least privilege principle
4. Rotate credentials regularly

## VPC Security

\`\`\`
Internet → Internet Gateway → Public Subnet → NAT Gateway → Private Subnet
\`\`\`

## Security Groups vs NACLs

| Feature | Security Groups | NACLs |
|---------|----------------|-------|
| Level | Instance | Subnet |
| State | Stateful | Stateless |
| Rules | Allow only | Allow & Deny |`,
    authorId: 'u6',
    authorName: 'Lisa Park',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisa',
    category: 'AWS',
    tags: ['AWS', 'Security', 'IAM', 'VPC'],
    readingTime: 18,
    publishedAt: '2024-10-25',
    isPublished: true,
    likes: 95,
    views: 1024,
    isFeatured: true,
  },
  {
    id: 'b6',
    title: 'Linux System Administration: Essential Commands',
    excerpt: 'Master the most important Linux commands every DevOps engineer needs to know.',
    content: `# Essential Linux Commands

A comprehensive reference for Linux system administration.

## File Operations
\`\`\`bash
ls -la           # List files with details
cp -r src/ dest/ # Copy directories
mv old new       # Move/rename
find / -name "*.log" # Find files
\`\`\`

## Process Management
\`\`\`bash
ps aux           # List all processes
kill -9 PID      # Force kill process
systemctl status nginx  # Service status
journalctl -f    # Follow system logs
\`\`\`

## Network Diagnostics
\`\`\`bash
netstat -tulpn   # Open ports
ss -s            # Socket statistics
curl -v URL      # HTTP debugging
dig domain.com   # DNS lookup
\`\`\``,
    authorId: 'u6',
    authorName: 'Lisa Park',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisa',
    category: 'Linux',
    tags: ['Linux', 'System Admin', 'Commands', 'DevOps'],
    readingTime: 10,
    publishedAt: '2024-10-20',
    isPublished: true,
    likes: 134,
    views: 1856,
    isFeatured: false,
  },
];

// ─── PROJECTS ─────────────────────────────────────────────────────────────────
export const mockProjects: Project[] = [
  {
    id: 'p1',
    title: 'Production-Ready Microservices on AWS',
    description: 'Build a scalable microservices architecture using Docker, Kubernetes, and AWS EKS with full CI/CD automation.',
    studentId: 'u1',
    studentName: 'Sarah Johnson',
    trainerId: 'u2',
    trainerName: 'Mark Chen',
    status: 'development',
    techStack: ['Docker', 'Kubernetes', 'AWS EKS', 'GitHub Actions', 'Terraform', 'Prometheus'],
    milestones: [
      { id: 'ms1', title: 'Architecture Design', description: 'Design system architecture and create diagrams', dueDate: '2024-11-05', isCompleted: false },
      { id: 'ms2', title: 'Service Containerization', description: 'Dockerize all microservices', dueDate: '2024-11-12', isCompleted: false },
      { id: 'ms3', title: 'Kubernetes Deployment', description: 'Deploy to EKS cluster', dueDate: '2024-11-20', isCompleted: false },
      { id: 'ms4', title: 'CI/CD Pipeline', description: 'Set up GitHub Actions pipeline', dueDate: '2024-11-25', isCompleted: false },
      { id: 'ms5', title: 'Monitoring Setup', description: 'Configure Prometheus & Grafana', dueDate: '2024-11-30', isCompleted: false },
    ],
    completionPercentage: 0,
    startDate: '2024-11-01',
    endDate: '2024-11-30',
    feedback: 'Great progress on the architecture design. The service separation is clean.',
  },
  {
    id: 'p2',
    title: 'Python Infrastructure Automation Suite',
    description: 'Develop a Python toolkit for automating AWS infrastructure management, log analysis, and deployment operations.',
    studentId: 'u4',
    studentName: 'Priya Sharma',
    trainerId: 'u6',
    trainerName: 'Lisa Park',
    status: 'planning',
    techStack: ['Python', 'Boto3', 'Click', 'pytest', 'AWS'],
    milestones: [
      { id: 'ms6', title: 'Requirements Gathering', description: 'Define tool requirements and scope', dueDate: '2024-11-08', isCompleted: false },
      { id: 'ms7', title: 'Core CLI Framework', description: 'Build the base CLI application', dueDate: '2024-11-15', isCompleted: false },
      { id: 'ms8', title: 'AWS Integration', description: 'Implement AWS service integrations', dueDate: '2024-11-25', isCompleted: false },
    ],
    completionPercentage: 0,
    startDate: '2024-11-05',
    endDate: '2024-11-30',
  },
];

// ─── NOTIFICATIONS ─────────────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    userId: 'u1',
    title: 'Linux Masterclass Ready',
    message: 'Welcome to Module 1: Complete Linux System Administration & Management. Start your practical labs in Area 1.',
    type: 'assignment',
    isRead: false,
    createdAt: '2024-11-05T08:00:00Z',
    link: '/courses/c1',
  },
];

// ─── CALENDAR EVENTS ──────────────────────────────────────────────────────────
export const mockCalendarEvents: CalendarEvent[] = [
  {
    id: 'ce1',
    title: 'Linux Management Live Lab',
    date: '2024-11-15',
    type: 'course',
    color: '#6366f1',
    description: 'Live interactive session on Linux user governance and storage management',
    userId: 'u1',
  },
  {
    id: 'ce2',
    title: 'System Administration Q&A',
    date: '2024-11-22',
    type: 'course',
    color: '#10b981',
    description: 'Weekly office hours with Mark Chen',
    userId: 'u1',
  },
];

// ─── ACHIEVEMENTS ─────────────────────────────────────────────────────────────
export const mockAchievements: Achievement[] = [
  { id: 'ach1', title: 'First Steps', description: 'Complete your first lesson', icon: '🎯', isEarned: false, xpReward: 50 },
  { id: 'ach2', title: 'Consistent Learner', description: 'Maintain a 7-day learning streak', icon: '🔥', isEarned: false, xpReward: 200 },
  { id: 'ach3', title: 'Code Warrior', description: 'Submit 5 assignments', icon: '⚔️', isEarned: false, xpReward: 300 },
  { id: 'ach4', title: 'Linux Master', description: 'Complete all 16 Linux modules', icon: '🐧', isEarned: false, xpReward: 400 },
  { id: 'ach5', title: 'Systemd Champion', description: 'Master service management & troubleshooting', icon: '⚙️', isEarned: false, xpReward: 500 },
  { id: 'ach6', title: 'Security Sentinel', description: 'Harden server & implement Fail2ban', icon: '🛡️', isEarned: false, xpReward: 250 },
  { id: 'ach7', title: 'Project Champion', description: 'Complete your first mini project', icon: '🏆', isEarned: false, xpReward: 1000 },
  { id: 'ach8', title: 'Automation Architect', description: 'Build Linux administration toolkit', icon: '⚡', isEarned: false, xpReward: 600 },
];

// ─── COURSE ENROLLMENTS ───────────────────────────────────────────────────────
export const mockEnrollments: CourseEnrollment[] = [
  { id: 'e1', userId: 'u1', courseId: 'c1', enrolledAt: '2024-01-20', completionPercentage: 0, lastAccessedAt: '2024-11-05' },
  { id: 'e3', userId: 'u4', courseId: 'c1', enrolledAt: '2024-02-12', completionPercentage: 0, lastAccessedAt: '2024-11-03' },
  { id: 'e4', userId: 'u5', courseId: 'c1', enrolledAt: '2024-01-25', completionPercentage: 0, lastAccessedAt: '2024-11-05' },
];

// ─── ANALYTICS DATA ───────────────────────────────────────────────────────────
export const studentAnalytics: {
  weeklyLearningHours: { day: string; hours: number }[];
  monthlyProgress: { month: string; assignments: number; tasks: number; lessons: number }[];
  skillsProgress: { skill: string; level: number }[];
  assignmentPerformance: { name: string; score: number }[];
} = {
  weeklyLearningHours: [
    { day: 'Mon', hours: 0 },
    { day: 'Tue', hours: 0 },
    { day: 'Wed', hours: 0 },
    { day: 'Thu', hours: 0 },
    { day: 'Fri', hours: 0 },
    { day: 'Sat', hours: 0 },
    { day: 'Sun', hours: 0 },
  ],
  monthlyProgress: [
    { month: 'Aug', assignments: 0, tasks: 0, lessons: 0 },
    { month: 'Sep', assignments: 0, tasks: 0, lessons: 0 },
    { month: 'Oct', assignments: 0, tasks: 0, lessons: 0 },
    { month: 'Nov', assignments: 0, tasks: 0, lessons: 0 },
  ],
  skillsProgress: [
    { skill: 'User & Group Management', level: 0 },
    { skill: 'Storage & LVM', level: 0 },
    { skill: 'Networking & UFW', level: 0 },
    { skill: 'Service Management (Systemd)', level: 0 },
    { skill: 'Security & Hardening', level: 0 },
    { skill: 'Bash Scripting & Automation', level: 0 },
  ],
  assignmentPerformance: [],
};

export const trainerAnalytics: {
  studentPerformance: { name: string; average: number }[];
  submissionRate: { assignment: string; rate: number }[];
  monthlyEngagement: { month: string; students: number; submissions: number }[];
} = {
  studentPerformance: [],
  submissionRate: [],
  monthlyEngagement: [
    { month: 'Sep', students: 0, submissions: 0 },
    { month: 'Oct', students: 0, submissions: 0 },
    { month: 'Nov', students: 3, submissions: 0 },
  ],
};

export const adminAnalytics = {
  userGrowth: [
    { month: 'Nov', users: 3 },
  ],
  courseEngagement: [
    { course: 'Module 1: Complete Linux System Administration', students: 3 },
  ],
  completionStats: [
    { name: 'Completed', value: 0, fill: '#6366f1' },
    { name: 'In Progress', value: 0, fill: '#f59e0b' },
    { name: 'Not Started', value: 100, fill: '#e5e7eb' },
  ],
};

