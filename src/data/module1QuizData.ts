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
    explanation: "For local shadow-password accounts, /etc/shadow stores password verification hashes and aging metadata. Hashing is not reversible password encryption. Access is restricted; external identity providers may store credentials elsewhere.",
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
      "visudo locks against concurrent edits and checks syntax before saving, reducing the risk of sudo configuration errors.",
      "visudo automatically encrypts the sudoers file.",
      "Standard text editors cannot open files owned by root."
    ],
    correctIndex: 1,
    explanation: "visudo provides locking and syntax checking. Keep an existing administrator session or recovery path available: valid syntax still does not prove the policy grants the intended access.",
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
    explanation: "Root-owned mode 0440 is the conventional choice for sudoers includes on these tracks. Validate the whole policy with visudo -c; ownership, mode, filename rules and local policy also matter.",
    topic: "Sudo Security"
  },
  {
    id: 17,
    question: "A developer complains they are locked out of their workstation. Which Ubuntu log file commonly contains authentication failures when the logging service is configured to write it?",
    options: [
      "/var/log/dmesg",
      "/var/log/auth.log",
      "/var/log/sysstat",
      "/var/log/dpkg.log"
    ],
    correctIndex: 1,
    explanation: "/var/log/auth.log is common on Ubuntu with the corresponding logging configuration; /var/log/secure is common on RHEL. Inspect the relevant system journal where appropriate. Availability and retention vary.",
    topic: "Incident Triage"
  },
  {
    id: 18,
    question: "What is the difference between a primary group and a supplementary group for a Linux user?",
    options: [
      "A user can belong to only one supplementary group, but up to 16 primary groups.",
      "An account has one primary GID and can have additional supplementary memberships for group-based access.",
      "Primary groups require passwords; supplementary groups do not.",
      "Supplementary groups apply only during SSH sessions."
    ],
    correctIndex: 1,
    explanation: "The account record defines a primary GID. Processes also carry supplementary groups. New file group ownership can be influenced by the effective group and setgid directories, so the primary group does not determine every new file unconditionally.",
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
    question: "A junior admin attempts 'sudo cat /etc/shadow' and receives: 'junior is not in the sudoers file. This incident will be reported.' What is the appropriate next step?",
    options: [
      "The shadow file is corrupt; run 'pwck'.",
      "Check the effective sudo policy and approved requirement; delegate only the necessary access if it is authorized.",
      "The user's password has expired; reset with 'passwd junior'.",
      "SELinux is in permissive mode; change to enforcing."
    ],
    correctIndex: 1,
    explanation: "The attempted sudo action is not authorized by the effective policy. Verify the account, exact command and business requirement. Broad administrative group membership is not an automatic fix, especially for reading sensitive password data.",
    topic: "Production Troubleshooting"
  }
];

