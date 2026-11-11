export interface QuizQuestion {
  id: number;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export const module1QuizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: "What is the unique numeric User Identifier (UID) assigned to the root superuser in all Linux systems?",
    options: ["1000", "0", "-1", "1"],
    correctIndex: 1,
    explanation: "In Linux, UID 0 is strictly reserved for the root superuser, granting unrestricted administrative privileges regardless of the username.",
    topic: "User Fundamentals"
  },
  {
    id: 2,
    question: "Which command correctly adds a regular user 'alex' and creates their home directory automatically with standard skeleton files?",
    options: [
      "useradd -m alex",
      "useradd -d alex",
      "adduser --no-home alex",
      "usermod -c alex"
    ],
    correctIndex: 0,
    explanation: "The -m flag in 'useradd -m' instructs the system to generate the user's home directory (/home/alex) and populate it with templates from /etc/skel.",
    topic: "User Provisioning"
  },
  {
    id: 3,
    question: "When adding an existing user 'sarah' to a supplementary group 'docker', why is the '-a' flag critical with 'usermod -G docker sarah'?",
    codeSnippet: "usermod -aG docker sarah",
    options: [
      "It makes the group active immediately without re-login.",
      "Without '-a' (append), usermod replaces all existing supplementary groups with only 'docker'.",
      "It assigns administrator permissions to the group.",
      "It creates the group 'docker' if it does not already exist."
    ],
    correctIndex: 1,
    explanation: "The '-G' flag defines the supplementary group list. Without '-a' (append), any groups previously assigned to the user will be removed, potentially revoking their other group accesses.",
    topic: "Group Management"
  },
  {
    id: 4,
    question: "Which directory contains the default template dotfiles (.bashrc, .profile) automatically copied into newly created users' home directories?",
    options: ["/etc/default", "/etc/skel", "/var/skel", "/usr/share/useradd"],
    correctIndex: 1,
    explanation: "/etc/skel (skeleton) contains the baseline hidden configuration files copied into any newly created home directory when 'useradd -m' or 'adduser' is executed.",
    topic: "Account Architecture"
  },
  {
    id: 5,
    question: "Examine the following /etc/passwd record. What does the 7th field ('/bin/bash') represent?",
    codeSnippet: "devops:x:1001:1001:DevOps Engineer:/home/devops:/bin/bash",
    options: [
      "The user's initial group name",
      "The cryptographic password hash algorithm",
      "The user's default login shell",
      "The path to the user's home directory"
    ],
    correctIndex: 2,
    explanation: "The 7 fields of /etc/passwd are: 1. Username, 2. Password placeholder ('x'), 3. UID, 4. GID, 5. GECOS (comment), 6. Home directory, 7. Default login shell.",
    topic: "/etc/passwd Architecture"
  },
  {
    id: 6,
    question: "Where are actual salted and hashed user passwords stored securely on modern Linux distributions?",
    options: ["/etc/passwd", "/etc/shadow", "/etc/security/passwd", "/var/log/auth.log"],
    correctIndex: 1,
    explanation: "/etc/shadow holds the encrypted password hashes along with password aging metadata. Unlike /etc/passwd (readable by all), /etc/shadow is restricted to root or shadow group.",
    topic: "Password Security"
  },
  {
    id: 7,
    question: "In /etc/shadow, if a user's password field starts with an exclamation mark '!' or asterisk '*', what does this indicate?",
    codeSnippet: "john:!$6$qZ7...:19800:0:90:7:::",
    options: [
      "The password will never expire.",
      "The account is locked and cannot log in via password authentication.",
      "The user is authenticated through LDAP / Kerberos.",
      "The password must be changed immediately on next boot."
    ],
    correctIndex: 1,
    explanation: "A leading exclamation mark ('!') prepended to the password hash invalidates any hashed match, effectively locking the account from password logins.",
    topic: "Account Locking"
  },
  {
    id: 8,
    question: "Which command inspects password aging, expiry dates, and warning periods for user 'kevin'?",
    options: [
      "passwd --info kevin",
      "chage -l kevin",
      "usermod -e kevin",
      "id -p kevin"
    ],
    correctIndex: 1,
    explanation: "'chage -l <username>' (change age list) displays detailed password aging policy information, including last password change, expiration date, and warning days.",
    topic: "Password Policies"
  },
  {
    id: 9,
    question: "What command forces a user 'intern1' to set a new password upon their very next interactive login?",
    options: [
      "chage -d 0 intern1",
      "passwd -l intern1",
      "usermod -e 0 intern1",
      "chage -M 0 intern1"
    ],
    correctIndex: 0,
    explanation: "'chage -d 0 <user>' sets the last password change date to epoch (Jan 1, 1970), prompting Linux PAM to require a mandatory password update upon next login.",
    topic: "Password Policies"
  },
  {
    id: 10,
    question: "How do you enforce a maximum password validity of 60 days with a 7-day warning period using the 'chage' command?",
    options: [
      "chage -m 7 -M 60 user",
      "chage -M 60 -W 7 user",
      "passwd -x 7 -w 60 user",
      "usermod --expire 60 --warn 7 user"
    ],
    correctIndex: 1,
    explanation: "'-M 60' specifies maximum days a password remains valid (60), while '-W 7' specifies warning days prior to expiration (7 days).",
    topic: "Password Policies"
  },
  {
    id: 11,
    question: "When offboarding an employee, which command removes the user account 'bob' AND recursively deletes their home directory and mail spool?",
    options: [
      "userdel bob",
      "userdel -r bob",
      "rmuser -f bob",
      "usermod --purge bob"
    ],
    correctIndex: 1,
    explanation: "'userdel -r <user>' removes the entry from user databases and recursively deletes both the user's home directory and their mail spool.",
    topic: "Employee Offboarding"
  },
  {
    id: 12,
    question: "Why should system administrators always edit the sudoers configuration using 'visudo' rather than opening '/etc/sudoers' with a standard text editor?",
    options: [
      "visudo runs with higher CPU priority.",
      "visudo locks the file against concurrent edits and validates syntax before writing, preventing fatal sudo lockouts.",
      "visudo automatically encrypts the sudoers file.",
      "Standard text editors cannot open files owned by root."
    ],
    correctIndex: 1,
    explanation: "'visudo' performs atomic locking and rigorous syntax checking before saving. A single typo in /etc/sudoers can permanently break root escalation for all administrators.",
    topic: "Sudo Governance"
  },
  {
    id: 13,
    question: "Consider this sudoers line: '%developers ALL=(ALL) /bin/systemctl restart nginx'. What does '%developers' signify?",
    options: [
      "All users whose username contains 'developers'.",
      "The rule applies to all members of the group named 'developers'.",
      "The command runs with 100% CPU priority.",
      "Only the primary owner of the developers directory can execute the command."
    ],
    correctIndex: 1,
    explanation: "In sudoers syntax, a leading percentage sign '%' designates a system group rather than an individual username.",
    topic: "Sudoers Syntax"
  },
  {
    id: 14,
    question: "On Ubuntu/Debian systems, which default group grants full sudo administrative privileges out-of-the-box?",
    options: ["wheel", "sudo", "admin", "rootgroup"],
    correctIndex: 1,
    explanation: "Ubuntu and Debian configure the 'sudo' group by default in /etc/sudoers. On RHEL, CentOS, Rocky Linux, and Fedora, the equivalent default group is 'wheel'.",
    topic: "Sudo Delegation"
  },
  {
    id: 15,
    question: "Which sudoers specification allows user 'monitor' to run '/usr/bin/htop' as root without prompting for a password?",
    options: [
      "monitor ALL=(root) NOPASSWD: /usr/bin/htop",
      "monitor ALL=(ALL) PASSWORDLESS: /usr/bin/htop",
      "monitor ALL=(ALL) SKIP_AUTH: /usr/bin/htop",
      "monitor ALL=ALLOW /usr/bin/htop"
    ],
    correctIndex: 0,
    explanation: "The 'NOPASSWD:' tag explicitly bypasses the user password verification requirement for the specified command path.",
    topic: "Sudoers Directives"
  },
  {
    id: 16,
    question: "What is the recommended file permission mode for modular custom drop-in files inside '/etc/sudoers.d/'?",
    options: ["0777", "0644", "0440", "0755"],
    correctIndex: 2,
    explanation: "Files in /etc/sudoers.d/ must have read-only permissions for root and group (0440 or 0400). If world-writable or misconfigured, sudo will ignore the file completely for security.",
    topic: "Sudo Security"
  },
  {
    id: 17,
    question: "A developer complains they are locked out of their workstation. Which log file on Ubuntu should an administrator inspect first to diagnose the authentication failure?",
    options: [
      "/var/log/dmesg",
      "/var/log/auth.log",
      "/var/log/sysstat",
      "/var/log/dpkg.log"
    ],
    correctIndex: 1,
    explanation: "On Debian/Ubuntu systems, /var/log/auth.log records all authentication events, failed logins, sudo attempts, and PAM transactions (on RHEL systems, this is /var/log/secure).",
    topic: "Incident Triage"
  },
  {
    id: 18,
    question: "What is the difference between a primary group and a supplementary group for a Linux user?",
    options: [
      "A user can belong to only one supplementary group, but up to 16 primary groups.",
      "The primary group is assigned to all new files created by the user; supplementary groups grant additional permissions.",
      "Primary groups require passwords; supplementary groups do not.",
      "Supplementary groups apply only during SSH sessions."
    ],
    correctIndex: 1,
    explanation: "The primary group (defined by the GID field in /etc/passwd) determines default file ownership for newly created files. Supplementary groups grant additional access to shared project resources.",
    topic: "Group Architecture"
  },
  {
    id: 19,
    question: "Which command creates a system daemon account 'prometheus' without an interactive login shell and with a system UID?",
    options: [
      "useradd -r -s /usr/sbin/nologin prometheus",
      "useradd -m -s /bin/bash prometheus",
      "adduser --interactive prometheus",
      "usermod -a -G root prometheus"
    ],
    correctIndex: 0,
    explanation: "The '-r' flag allocates a system UID (<1000 on most distributions) and '-s /usr/sbin/nologin' (or /bin/false) blocks interactive shell logins for service daemons.",
    topic: "System Accounts"
  },
  {
    id: 20,
    question: "A junior admin attempts 'sudo cat /etc/shadow' and receives: 'junior is not in the sudoers file. This incident will be reported.' What is the root cause and standard fix?",
    options: [
      "The shadow file is corrupt; run 'pwck'.",
      "The user lacks sudo privileges; add the user to the 'sudo' (or 'wheel') group using 'usermod -aG sudo junior'.",
      "The user's password has expired; reset with 'passwd junior'.",
      "SELinux is in permissive mode; change to enforcing."
    ],
    correctIndex: 1,
    explanation: "This error occurs when the user is neither listed in /etc/sudoers nor a member of an authorized administrative group like 'sudo' or 'wheel'. Adding the user with 'usermod -aG sudo junior' resolves it.",
    topic: "Production Troubleshooting"
  }
];

