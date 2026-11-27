# Coverage before lab updates

Every lesson route was compared with its rendered beats, notes and linked exercises. This baseline includes the prior content-audit labs.

## Linux Basics

Theory module in lesson notes. 8 runnable records and 0 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/basics/1 · Linux at a glance | uname --release fails with exit 1. The program rejects the option before asking the kernel. uname -r is the correct command for the running kerne / Linux is the kernel that controls the machine’s hardware. Add a shell, GNU tools and applications, and you have the operating system you use ever / A terminal displays text and sends keystrokes. Bash is the shell that interprets those keystrokes as commands. For unfamiliar flags, use the comm **Examples** uname --release · uname -o · uname -r | learn-basics-1, audit-basics-identity | No linked file/state check. Exact examples without a linked reference solution: uname --release. Equivalent examples may exist. |
| #/basics/2 · The kernel runs the hardware | nproc counts the CPUs available to this process. If it succeeds, Bash runs free -h and pipes its output to grep Mem. / The kernel tracks CPU and memory availability. A backup process also relies on the kernel and its network driver to send data. **Examples** nproc --count · nproc && free -h \| grep Mem | learn-basics-2 | No linked file/state check. Exact examples without a linked reference solution: nproc --count. Equivalent examples may exist. |
| #/basics/3 · The shell is your interpreter | Bash parses the command line and finds ls through $PATH. It starts ls and head as separate processes. / The shell connects their file descriptors. ls writes into the pipe, head prints the first two lines, and Bash shows a fresh prompt. / For an external program, a child can inherit the shell’s working directory and environment, then exec replaces that child’s program image. Builti **Examples** lss -l /etc \| head -2 · ls -l /etc \| head -2 | learn-basics-3 | No linked file/state check. Exact examples without a linked reference solution: lss -l /etc \| head -2. Equivalent examples may exist. |
| #/basics/4 · Programs ask through system calls | strace shows requests that ls makes to the kernel. Follow it opening /etc, reading directory entries, and writing the result. / The kernel checks requests at the boundary between user and kernel space. A bad memory access in a user process normally terminates that process  / “Everything is a file” describes common interfaces. The kernel exposes some devices and process information through ordinary-looking paths. See t **Examples** strace -e trace=openat,getdents64,wriet ls /etc · strace -e trace=openat,getdents64,write ls /etc | audit-basics-trace | No linked file/state check. Exact examples without a linked reference solution: strace -e trace=openat,getdents64,wriet ls /etc · strace -e trace=openat,getdents64,write ls /etc. Equivalent examples may exist. |
| #/basics/5 · Same kernel, many distributions | /etc/os-release tells you which distribution is running. Ubuntu and Debian use apt to install .deb packages. / Fedora and RHEL use dnf for .rpm packages. All four use Linux, although they ship different kernel builds, tools, and support schedules. / Linux filenames on the lab filesystem are case-sensitive: notes.txt and Notes.txt are two names. The kernel is distributed under GPL version 2 on **Examples** cat /etc/os-relese \| head -1 · cat /etc/os-release \| head -1 · sudo apt install nginx · sudo dnf install nginx | learn-basics-5, audit-basics-files-and-licenses | 1 with file/state checks. Exact examples without a linked reference solution: sudo dnf install nginx. Equivalent examples may exist. |
| #/basics/6 · The whole stack | Hardware at the bottom. The kernel above it shares the CPU, hands out memory, drives devices and protects everything. Programs — including the sh / A distribution packages all of it with a package manager and a support policy. Next you’ll learn the commands you’ll type every day. **Examples** uname -smr | learn-basics-6 | No linked file/state check. Every exact example has a linked reference. |

Review flags

- learn-basics-1 · exact command or guided-token checks only
- learn-basics-2 · exact command or guided-token checks only
- learn-basics-3 · exact command or guided-token checks only
- learn-basics-6 · exact command or guided-token checks only
- audit-basics-identity · exact command or guided-token checks only
- audit-basics-files-and-licenses · exact command or guided-token checks only
- audit-basics-trace · exact command or guided-token checks only

## Linux Commands

Theory module in lesson notes. 12 runnable records and 0 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/commands/1 · Reading the prompt | Bash rejects whami because it can’t find a command by that name. The prompt alex@web01:~$ is where Bash waits for the corrected command. / Read the prompt from left to right: user alex, host web01, and home directory ~. By convention, $ marks an ordinary user and # marks root. / Use hostname to identify the host, whoami for your effective user, uname -r for the kernel, date for the clock and uptime for time since boot and **Examples** whami · whoami | learn-commands-1, audit-commands-host-status | No linked file/state check. Exact examples without a linked reference solution: whami. Equivalent examples may exist. |
| #/commands/2 · Find your location and files | pwd prints your current directory as an absolute path. ls lists its entries, or takes another directory as an argument without moving you there. / Read an ls -l row from left to right: permissions, link count, owner, group, byte size, modification date, and name. Add -a to include hidden ent / ls -R projects descends into subdirectories. Bash expands an unquoted * to any number of characters, ? to one, and [ab] to one listed character.  **Examples** pwd · ls · ls -l · ls -a · ls -lh | learn-commands-2, audit-commands-wildcards | No linked file/state check. Every exact example has a linked reference. |
| #/commands/3 · cd: move around the directory tree | An absolute path starts at /. A relative path starts where you are. From /home, cd alex enters /home/alex. / cd .. goes to the parent, cd ~ goes home, and cd - returns to the previous directory and prints it. Use pwd after a silent move to check where yo / . means the current directory, and .. means its parent. cd . leaves you in place. HOME names your home directory. PATH is the ordered list that B **Examples** cd missing-dir · cd /home · cd alex · cd .. · cd ~ · cd - | learn-commands-3, audit-commands-paths | 1 with file/state checks. Exact examples without a linked reference solution: cd missing-dir. Equivalent examples may exist. |
| #/commands/4 · cat and echo: read, print and redirect | cat notes.txt copies the file’s contents to standard output, normally your terminal. echo "Deploy" prints text and a newline. For a long file, tr / The shell handles redirection. > sends output to a file and normally replaces its old contents. >> adds output at the end. Both can create a new  / head -n 2 and tail -n 2 read the first or last two lines. Single quotes preserve literal text, double quotes permit expansion, and a backslash ca **Examples** cat nofile · cat notes.txt · echo "Deploy" · echo "Deploy" > notes.txt · echo "Test" >> notes.txt | learn-commands-4, audit-commands-streams | 2 with file/state checks. Exact examples without a linked reference solution: cat nofile. Equivalent examples may exist. |
| #/commands/5 · Find help for a Linux command | man ls opens the installed manual in a pager. In less, press / to search, Enter to find a match, and q to quit. / Use ls --help for a quick reference from the program, type ls to see what Bash runs, and whatis ls for a one-line summary from the manual index. / whatis ls searches a manual index by name. apropos directory searches its descriptions. type can identify a builtin or alias, while which searche **Examples** man ls · ls --help · type ls · whatis ls | audit-commands-help | No linked file/state check. Exact examples without a linked reference solution: type ls. Equivalent examples may exist. |
| #/commands/6 · Bash history and exit codes | Interactive Bash records commands in history. !! repeats the latest entry, !101 runs entry 101, and Ctrl+R lets you review a match before pressin / Read $? immediately after the command you want to check. true exits with 0 and cat missing exits with 1 when it cannot open the file. / A semicolon runs the next command unconditionally. && runs it after success and \|\| after failure. $(pwd) inserts a command’s output, which you ca **Examples** pwd · ls · history 3 · !! · !101 · true; echo $? · cat missing; echo $? | learn-commands-6, audit-commands-status | No linked file/state check. Exact examples without a linked reference solution: !101 · true; echo $? · cat missing; echo $?. Equivalent examples may exist. |
| #/commands/7 · Put the commands together | Start with the prompt. Use pwd to check where you are, cd to move and ls to inspect what’s there. Then use cat to read a file or echo to print te / Look up unfamiliar flags with man or --help. Use history to recall a command and $? to check its result. Next you’ll work with files and director **Examples** cd ~ · pwd · ls · cat notes.txt | learn-commands-7 | No linked file/state check. Every exact example has a linked reference. |

Review flags

- learn-commands-1 · exact command or guided-token checks only
- learn-commands-2 · exact command or guided-token checks only
- learn-commands-6 · exact command or guided-token checks only
- learn-commands-7 · exact command or guided-token checks only
- audit-commands-wildcards · exact command or guided-token checks only
- audit-commands-paths · exact command or guided-token checks only
- audit-commands-help · exact command or guided-token checks only
- audit-commands-status · exact command or guided-token checks only
- audit-commands-host-status · exact command or guided-token checks only

## File and Directory Management

Theory module m02. 81 runnable records and 2 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/files/1 · Turn loose files into a project | Your home directory has a README, a draft and an old scratch log, but ls project fails because the project directory doesn’t exist. / Build a directory tree, copy the README, move the draft, delete the scratch log and check the result with find. **Examples** ls project · mkdir -p project/src project/docs · cp README.md project/README.md · mv draft.txt project/docs/ · rm scratch.log · find project -name "README.md" | l_2_guide-fixture-e7b449348ff1, l_2_guide-fixture-fac8d675cbee, l_2_guide-60ea81a61c5b, l_2_guide-3e7027e9c71a, l_2_guide-fixture-8beaa1b6389d, l_2_guide-0c3a829f4fb3, l_2_guide-d647a481f82a, l_2_guide-fixture-060fc98a3946, l_2_guide-fixture-6eed9c52036b, l_2_guide-fixture-1e1e2267ea27, l_2_guide-fixture-cf699ff609c3, l_2_guide-fixture-f9cc7af4bd17, l_2_guide-96c55db7563f, l_2_guide-fixture-28723a421ab9, l_2_guide-5ad358626136, l_2_guide-5ede1f15ba40, l_2_guide-fixture-d6bf696cd826, l_2_guide-fixture-8f15b099ef7a, l_2_guide-3c9c3a25f60d, l_2_guide-10a819147f23, l_2_guide-51a18ed34497 | 4 with file/state checks. Exact examples without a linked reference solution: ls project · mkdir -p project/src project/docs · cp README.md project/README.md · mv draft.txt project/docs/ · rm scratch.log · find project -name "README.md". Equivalent examples may exist. |
| #/files/2 · Make directories with mkdir | mkdir project creates a directory under your working directory. Running it again fails because that name is already in use. / mkdir -p project/src/utils creates missing parents in order and accepts existing directories. Then ls -d verifies the path. **Examples** ls -d project · mkdir project · mkdir -p project/src/utils · ls -d project/src/utils | c1-lab-lab1, l_2_guide-cb8c96427089, l_2_guide-b6cfc399a874, l_2_guide-08079145d9a6, ptask_2_1, asgn_2_1 | 6 with file/state checks. Exact examples without a linked reference solution: ls -d project · mkdir project · mkdir -p project/src/utils · ls -d project/src/utils. Equivalent examples may exist. |
| #/files/3 · Create empty files with touch | touch notes.txt makes a zero-byte file if the path is missing. Running it on an existing file updates its access and modification times and prese / When you pass several paths, touch handles them in the order supplied. Use stat -c %s to verify a file’s byte count. / The suffix is a naming convention. Use file to inspect what a file contains and wc to count lines, words, or bytes. cat > file reads stdin and re **Examples** ls -A · touch notes.txt · touch a b c · stat -c %s notes.txt | c1-lab-lab2, l_2_guide-584e32c81c28, l_2_guide-a7617a0a0151, l_2_guide-dd712a9a3823, l_2_guide-d9e13ea42df9, l_2_guide-abd8f2ed8081, l_2_guide-076dbb4fc1b2, l_2_guide-4f2f2700c29d, audit-files-write-and-archive | 9 with file/state checks. Exact examples without a linked reference solution: ls -A · touch notes.txt · touch a b c · stat -c %s notes.txt. Equivalent examples may exist. |
| #/files/4 · Copy files and directories | cp README.md README.bak writes the same bytes to a new file and leaves the original in place. Use cp -i to confirm an overwrite. / cp -r src backup/ copies the directory and every child. Here backup/ is absent at first, so it becomes the root of the copied tree. / cp -p requests preservation of mode, timestamps and ownership when permitted. cp -i asks before overwriting. A hard link adds a directory entry f **Examples** ls · cp README.md README.bak · cp src backup · cp -r src backup/ · cp -i README.md README.bak | c1-lab-lab5, l_2_guide-fixture-0faa40f84a72, l_2_guide-fixture-3b7860d31e60, l_2_guide-fixture-97490b557b3b, l_2_guide-fixture-3d20583a8f45, l_2_guide-fixture-46fc8a49a472, l_2_guide-fixture-684112aaeeba, l_2_guide-fixture-dabf024f3c73, l_2_guide-9c8fe427b4e0, l_2_guide-fixture-b82e8cff438c, l_2_guide-15ba06052a1c, l_2_guide-b48877b2ae18, l_2_guide-fixture-f56e723a7f52, ptask_2_3, asgn_2_3, audit-files-copy-metadata | 16 with file/state checks. Exact examples without a linked reference solution: ls · cp README.md README.bak · cp src backup · cp -r src backup/ · cp -i README.md README.bak. Equivalent examples may exist. |
| #/files/5 · Move and rename with mv | mv notes.txt draft.txt gives the same file a new name. mv draft.txt docs/ moves the file into an existing directory, keeping the name. / Within the same filesystem the change is typically quick because mv updates directory entries. The file’s contents stay the same. **Examples** cat notes.txt · mv notes.txt draft.txt · mv draft.txt docs/ · cat docs/draft.txt · ls docs | c1-lab-lab3, l_2_guide-fixture-3c475d68001e, l_2_guide-fixture-750a0063bd70, l_2_guide-fixture-cb955dce76aa, l_2_guide-fixture-a86c2b1f942a | 5 with file/state checks. Exact examples without a linked reference solution: cat notes.txt · mv notes.txt draft.txt · mv draft.txt docs/ · cat docs/draft.txt · ls docs. Equivalent examples may exist. |
| #/files/6 · Remove files and directories safely | Plain rm can unlink a file but refuses a directory. rm -r removes a directory tree, working through its children. / rm -i asks for a decision. Adding -f suppresses prompts and ignores missing paths. Use the example only with a disposable scratch directory. / rm removes directory entries directly. There is no trash. Preview wildcard matches using ls with the same spelling and working directory. In the  **Examples** rm old.log · rm backup · rm -r backup · rm -i keep.log · rm -rf cache/ · ls | c1-lab-lab4, c1-lab-lab6, l_2_guide-fixture-29db916d5132, l_2_guide-fixture-0754942d6861, l_2_guide-fixture-7b2c04fdf408, l_2_guide-fixture-998babdbd668, l_2_guide-9f745eaf6fa9, l_2_guide-fixture-01cb3bdd1653, l_2_guide-fixture-78dba270856c, l_2_guide-fixture-ba353feebd72, l_2_guide-fixture-b3eb4fc73141, l_2_guide-fixture-315d9bd334de, l_2_guide-fixture-2a252e92aa3f, ptask_2_4, audit-files-confirm-removal | 11 with file/state checks. Exact examples without a linked reference solution: rm old.log · rm backup · rm -r backup · rm -i keep.log · rm -rf cache/ · ls. Equivalent examples may exist. |
| #/files/7 · Search a directory tree with find | The dot in find . starts at the current directory. Quote "*.log" so Bash passes the pattern to find. The illustration shows one possible visit or / Add filters to narrow the results. Both example logs are at least eight days old, and only old.log is larger than 10 MiB. / locate searches an index, which can omit recently created paths and retain recently removed ones. Use find for a live check under a known directo **Examples** pwd · find . -name "*.log" · find . -type f -name "*.log" · find . -type d · find . -type f -name "*.log" -mtime +7 · find . -type f -name "*.log" -mtime +7 -size +10M · find . -type f -name "*.log" -exec ls {} + | l_2_guide-f54edfe06cd9, l_2_guide-0197cf552a99, l_2_guide-87e073d01dd0, l_2_guide-0b7386b694ad, l_2_guide-a15dcbc7e213, l_2_guide-fixture-192f571f2f6b, l_2_guide-7968a4464de2, l_2_guide-bb7e290fa47f, audit-files-indexed-search | 1 with file/state checks. Exact examples without a linked reference solution: pwd · find . -name "*.log" · find . -type f -name "*.log" · find . -type d · find . -type f -name "*.log" -mtime +7 · find . -type f -name "*.log" -mtime +7 -size +10M · find . -type f -name "*.log" -exec ls {} +. Equivalent examples may exist. |
| #/files/8 · Build and clean up a project tree | Use mkdir and touch to create a project, then cp to make a separate copy and mv to organize the original. / Use find to verify the exact path you want to clean up. Remove the temporary copy once you’ve confirmed the file you want to keep. **Examples** pwd · mkdir -p project/docs · touch project/notes.txt · cp project/notes.txt project/notes.bak · mv project/notes.txt project/docs/draft.txt · find project -name "*.bak" · rm project/notes.bak | None | No linked file/state check. Exact examples without a linked reference solution: pwd · mkdir -p project/docs · touch project/notes.txt · cp project/notes.txt project/notes.bak · mv project/notes.txt project/docs/draft.txt · find project -name "*.bak" · rm project/notes.bak. Equivalent examples may exist. |

Review flags

- c1-lab-lab4 · exact command or guided-token checks only
- l_2_guide-fixture-e7b449348ff1 · exact command or guided-token checks only
- l_2_guide-fixture-e7b449348ff1 · generic instructions
- l_2_guide-fixture-fac8d675cbee · exact command or guided-token checks only
- l_2_guide-fixture-fac8d675cbee · generic instructions
- l_2_guide-fixture-8beaa1b6389d · generic instructions
- l_2_guide-dd712a9a3823 · generic instructions
- l_2_guide-d9e13ea42df9 · generic instructions
- l_2_guide-d647a481f82a · exact command or guided-token checks only
- l_2_guide-fixture-060fc98a3946 · exact command or guided-token checks only
- l_2_guide-fixture-060fc98a3946 · generic instructions
- l_2_guide-fixture-6eed9c52036b · exact command or guided-token checks only
- l_2_guide-fixture-6eed9c52036b · generic instructions
- l_2_guide-fixture-1e1e2267ea27 · exact command or guided-token checks only
- l_2_guide-fixture-1e1e2267ea27 · generic instructions
- l_2_guide-fixture-cf699ff609c3 · exact command or guided-token checks only
- l_2_guide-fixture-cf699ff609c3 · generic instructions
- l_2_guide-fixture-f9cc7af4bd17 · exact command or guided-token checks only
- l_2_guide-fixture-f9cc7af4bd17 · generic instructions
- l_2_guide-96c55db7563f · exact command or guided-token checks only
- l_2_guide-fixture-28723a421ab9 · exact command or guided-token checks only
- l_2_guide-fixture-28723a421ab9 · generic instructions
- l_2_guide-fixture-0faa40f84a72 · generic instructions
- l_2_guide-fixture-3b7860d31e60 · generic instructions
- l_2_guide-fixture-97490b557b3b · generic instructions
- l_2_guide-fixture-3d20583a8f45 · generic instructions
- l_2_guide-fixture-46fc8a49a472 · generic instructions
- l_2_guide-fixture-684112aaeeba · generic instructions
- l_2_guide-fixture-dabf024f3c73 · generic instructions
- l_2_guide-fixture-3c475d68001e · generic instructions
- l_2_guide-fixture-750a0063bd70 · generic instructions
- l_2_guide-fixture-cb955dce76aa · generic instructions
- l_2_guide-fixture-a86c2b1f942a · generic instructions
- l_2_guide-fixture-29db916d5132 · generic instructions
- l_2_guide-fixture-0754942d6861 · generic instructions
- l_2_guide-fixture-7b2c04fdf408 · generic instructions
- l_2_guide-fixture-998babdbd668 · generic instructions
- l_2_guide-9f745eaf6fa9 · exact command or guided-token checks only
- l_2_guide-f54edfe06cd9 · exact command or guided-token checks only
- l_2_guide-0197cf552a99 · exact command or guided-token checks only
- l_2_guide-87e073d01dd0 · exact command or guided-token checks only
- l_2_guide-0b7386b694ad · exact command or guided-token checks only
- l_2_guide-a15dcbc7e213 · exact command or guided-token checks only
- l_2_guide-fixture-192f571f2f6b · exact command or guided-token checks only
- l_2_guide-fixture-192f571f2f6b · generic instructions
- l_2_guide-5ad358626136 · exact command or guided-token checks only
- l_2_guide-5ede1f15ba40 · exact command or guided-token checks only
- l_2_guide-9c8fe427b4e0 · generic instructions
- l_2_guide-fixture-b82e8cff438c · generic instructions
- l_2_guide-fixture-01cb3bdd1653 · exact command or guided-token checks only
- l_2_guide-fixture-01cb3bdd1653 · generic instructions
- l_2_guide-fixture-78dba270856c · generic instructions
- l_2_guide-fixture-ba353feebd72 · exact command or guided-token checks only
- l_2_guide-fixture-ba353feebd72 · generic instructions
- l_2_guide-fixture-b3eb4fc73141 · generic instructions
- l_2_guide-fixture-315d9bd334de · generic instructions
- l_2_guide-fixture-2a252e92aa3f · generic instructions
- l_2_guide-7968a4464de2 · exact command or guided-token checks only
- l_2_guide-bb7e290fa47f · exact command or guided-token checks only
- l_2_guide-fixture-d6bf696cd826 · exact command or guided-token checks only
- l_2_guide-fixture-d6bf696cd826 · generic instructions
- l_2_guide-fixture-8f15b099ef7a · exact command or guided-token checks only
- l_2_guide-fixture-8f15b099ef7a · generic instructions
- l_2_guide-3c9c3a25f60d · exact command or guided-token checks only
- l_2_guide-10a819147f23 · exact command or guided-token checks only
- l_2_guide-51a18ed34497 · exact command or guided-token checks only
- l_2_guide-fixture-f56e723a7f52 · generic instructions

## User Management

Theory module m01. 60 runnable records and 3 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/users/1 · Read a Linux user account | /etc/passwd lists the name, UID, primary GID, comment, home and shell for each local account. UID 0 identifies root. Alex and Bob are example use / The x field points to /etc/shadow. That file holds password hashes and aging data. An ordinary user such as Alex needs authorized elevation to re / UID 0 identifies root. Local account ranges come from /etc/login.defs. Starting ordinary users at 1000 and reserving lower IDs for system account **Examples** grep -E "^(root\|alex)" /etc/passwd · id · cat /etc/shadow · sudo cat /etc/shadow | l_1_guide-fixture-dea7f1b88d71, l_1_guide-fixture-37ec57b89fe8, l_1_guide-9d723d0c2897, l_1_guide-fixture-6108fb3d44ce, l_1_guide-c5bac94b4cb4, l_1_guide-fixture-b69b276577e1, l_1_guide-1cca74282704, l_1_guide-fixture-24ad06af0fa7, l_1_guide-49b7c03abc17, l_1_guide-fixture-6a101dab7770, l_1_guide-c0f709dd29b3, l_1_guide-ec40ddb6fa1d, l_1_guide-97ebd2c2c8fc, l_1_guide-bc796137eb8e, l_1_guide-fixture-2b6c4f113bad, l_1_guide-fixture-820a39e0bf8a, l_1_guide-fixture-2d61130c964e, l_1_guide-fixture-1d797f86c4da, l_1_guide-fixture-febe08e3c445, l_1_guide-725f17da7a86, ptask_1_1 | 8 with file/state checks. Exact examples without a linked reference solution: grep -E "^(root\|alex)" /etc/passwd · id · cat /etc/shadow · sudo cat /etc/shadow. Equivalent examples may exist. |
| #/users/2 · Create Bob and set a password | useradd creates a local account. Add -m to make its home directory and -s /bin/bash to choose the login shell. / The new password field is locked with !. Set a password using passwd, then verify the identity with id and the account record with getent. / Use -d for a custom home and -G for supplementary groups when creating the account. With -m, new home files can come from /etc/skel. Debian-famil **Examples** passwd bob · sudo useradd -m -s /bin/bash bob · sudo passwd bob · id bob · getent passwd bob | c1-lab-users, l_1_guide-000673c1a926, l_1_guide-b589aec0dfc9, l_1_guide-6ea95d6edcca, l_1_guide-fixture-d8bfafedf22f, l_1_guide-fixture-a94d6d28f1da, l_1_guide-fixture-20ede1d1316a, l_1_guide-fixture-1af066b05209, l_1_guide-c6434e6f5b57, l_1_guide-fixture-a6662aae871c, l_1_guide-9c4938724580, l_1_guide-fixture-80242d7252f6, l_1_guide-81203ffbe342, l_1_guide-03aa990880a2, l_1_guide-00f5271102e1, asgn_1_1, audit-users-home-skeleton | 12 with file/state checks. Exact examples without a linked reference solution: passwd bob. Equivalent examples may exist. |
| #/users/3 · Switch identities with su and sudo | su - bob opens a login shell and starts in /home/bob. As Alex, authenticate with Bob’s password. Run exit to return to Alex’s shell. / sudo -u bob whoami runs only whoami as Bob. Its policy may ask Alex for Alex’s password. The status tile shows the identity in focus and the reco / who lists active terminal logins, w adds system activity and the current command, and last reads recorded sessions where the login history is ena **Examples** whoami · su - bob · pwd · exit · sudo -u bob whoami · id | audit-users-logins-and-policy | No linked file/state check. Exact examples without a linked reference solution: whoami · su - bob · pwd · exit · sudo -u bob whoami · id. Equivalent examples may exist. |
| #/users/4 · Change Bob’s account with usermod | -G replaces supplementary groups. Add -a to keep existing memberships. Membership in Ubuntu’s sudo group normally grants administrative privilege / With Bob logged out, -s sets the login shell, -l renames the login, and -d with -m changes the home path and moves its contents. This lab has Zsh **Examples** id -nG bob · sudo usermod -G sudo bob · sudo usermod -G devs bob · sudo usermod -aG sudo bob · sudo usermod -s /bin/zsh bob · sudo usermod -l robert bob · sudo usermod -d /home/robert -m robert · getent passwd robert | l_1_guide-fixture-783b525351f9, l_1_guide-fixture-43b3cf0bdf0c, l_1_guide-fixture-2c0c18c7dc0e, l_1_guide-fixture-bf046cfad616, l_1_guide-fixture-0ecf13bc5dc1, l_1_guide-fixture-4029a9df5e91, l_1_guide-fixture-95fd2bb38dcb | 7 with file/state checks. Exact examples without a linked reference solution: id -nG bob · sudo usermod -G sudo bob · sudo usermod -G devs bob · sudo usermod -aG sudo bob · sudo usermod -s /bin/zsh bob · sudo usermod -l robert bob · sudo usermod -d /home/robert -m robert · getent passwd robert. Equivalent examples may exist. |
| #/users/5 · Lock the password before deletion | usermod -L and passwd -l prefix the stored hash with !, blocking password authentication. passwd -S reports L for locked or P for a usable passwo / Password locking leaves files and existing sessions in place. Review other ways to sign in, including SSH keys, before offboarding. usermod -U re / passwd -e expires the password and can require a reset on the next password-based login. chage -l reports aging and account expiration. The two c **Examples** sudo passwd -S bob · sudo usermod -L bob · su - bob · sudo usermod -U bob · sudo passwd -l bob | c1-lab-passwords, l_1_guide-fixture-77bc30b4711d, l_1_guide-fixture-03fc83a6be0e, l_1_guide-fixture-c55ebc9a8352, l_1_guide-fixture-924736e38925, l_1_guide-fixture-e5b68d344f28, l_1_guide-fixture-f35ea5f14871, l_1_guide-fixture-bdbfa7d03b03, l_1_guide-fixture-bad44912c99e, ptask_1_2, asgn_1_2 | 8 with file/state checks. Exact examples without a linked reference solution: sudo passwd -S bob · sudo usermod -L bob · su - bob · sudo usermod -U bob · sudo passwd -l bob. Equivalent examples may exist. |
| #/users/6 · Remove Bob’s account and files | userdel refuses to remove a user who still owns a running process. Ask Bob to log out and check for remaining processes before retrying. / Plain userdel removes the account records and keeps the home and mail spool. -r removes those paths too. This lab recreates the account between t **Examples** sudo userdel bob · ps -u bob -o pid,comm · ls -d /home/bob · sudo useradd -M -d /home/bob -s /bin/bash bob · sudo userdel -r bob · id bob | l_1_guide-fixture-9fb76a9bcc7f, l_1_guide-fixture-069731373d41, l_1_guide-1487360391dc | 2 with file/state checks. Exact examples without a linked reference solution: sudo userdel bob · ps -u bob -o pid,comm · ls -d /home/bob · sudo useradd -M -d /home/bob -s /bin/bash bob · sudo userdel -r bob · id bob. Equivalent examples may exist. |
| #/users/7 · Follow a Linux account’s lifecycle | Accounts live in /etc/passwd and password hashes in /etc/shadow. Create the user, set the password, and check identity with id or whoami. / Lock access while you review sessions and files. Remove the account when ready, using -r only when its home and mail are also ready for deletion. **Examples** id · sudo useradd -m -s /bin/bash bob · sudo passwd bob · sudo -u bob whoami · sudo usermod -L bob · sudo userdel -r bob | None | No linked file/state check. Exact examples without a linked reference solution: id · sudo useradd -m -s /bin/bash bob · sudo passwd bob · sudo -u bob whoami · sudo usermod -L bob · sudo userdel -r bob. Equivalent examples may exist. |

Review flags

- l_1_guide-fixture-dea7f1b88d71 · exact command or guided-token checks only
- l_1_guide-fixture-dea7f1b88d71 · generic instructions
- l_1_guide-fixture-d8bfafedf22f · exact command or guided-token checks only
- l_1_guide-fixture-d8bfafedf22f · generic instructions
- l_1_guide-fixture-a94d6d28f1da · exact command or guided-token checks only
- l_1_guide-fixture-a94d6d28f1da · generic instructions
- l_1_guide-fixture-20ede1d1316a · exact command or guided-token checks only
- l_1_guide-fixture-20ede1d1316a · generic instructions
- l_1_guide-fixture-1af066b05209 · generic instructions
- l_1_guide-fixture-a6662aae871c · exact command or guided-token checks only
- l_1_guide-fixture-a6662aae871c · generic instructions
- l_1_guide-fixture-80242d7252f6 · exact command or guided-token checks only
- l_1_guide-fixture-80242d7252f6 · generic instructions
- l_1_guide-fixture-783b525351f9 · generic instructions
- l_1_guide-fixture-43b3cf0bdf0c · generic instructions
- l_1_guide-fixture-2c0c18c7dc0e · generic instructions
- l_1_guide-fixture-bf046cfad616 · generic instructions
- l_1_guide-fixture-77bc30b4711d · generic instructions
- l_1_guide-fixture-0ecf13bc5dc1 · generic instructions
- l_1_guide-fixture-4029a9df5e91 · generic instructions
- l_1_guide-fixture-03fc83a6be0e · exact command or guided-token checks only
- l_1_guide-fixture-03fc83a6be0e · generic instructions
- l_1_guide-fixture-c55ebc9a8352 · exact command or guided-token checks only
- l_1_guide-fixture-c55ebc9a8352 · generic instructions
- l_1_guide-fixture-924736e38925 · generic instructions
- l_1_guide-fixture-9fb76a9bcc7f · generic instructions
- l_1_guide-fixture-069731373d41 · generic instructions
- l_1_guide-fixture-37ec57b89fe8 · exact command or guided-token checks only
- l_1_guide-fixture-37ec57b89fe8 · generic instructions
- l_1_guide-fixture-6108fb3d44ce · exact command or guided-token checks only
- l_1_guide-fixture-6108fb3d44ce · generic instructions
- l_1_guide-c5bac94b4cb4 · exact command or guided-token checks only
- l_1_guide-fixture-b69b276577e1 · exact command or guided-token checks only
- l_1_guide-fixture-b69b276577e1 · generic instructions
- l_1_guide-1cca74282704 · exact command or guided-token checks only
- l_1_guide-fixture-24ad06af0fa7 · generic instructions
- l_1_guide-fixture-6a101dab7770 · exact command or guided-token checks only
- l_1_guide-fixture-6a101dab7770 · generic instructions
- l_1_guide-fixture-e5b68d344f28 · generic instructions
- l_1_guide-fixture-f35ea5f14871 · generic instructions
- l_1_guide-fixture-bdbfa7d03b03 · generic instructions
- l_1_guide-fixture-bad44912c99e · exact command or guided-token checks only
- l_1_guide-fixture-bad44912c99e · generic instructions
- l_1_guide-fixture-95fd2bb38dcb · generic instructions
- l_1_guide-97ebd2c2c8fc · exact command or guided-token checks only
- l_1_guide-bc796137eb8e · exact command or guided-token checks only
- l_1_guide-fixture-2b6c4f113bad · generic instructions
- l_1_guide-fixture-820a39e0bf8a · generic instructions
- l_1_guide-fixture-2d61130c964e · exact command or guided-token checks only
- l_1_guide-fixture-2d61130c964e · generic instructions
- l_1_guide-fixture-1d797f86c4da · exact command or guided-token checks only
- l_1_guide-fixture-1d797f86c4da · generic instructions
- l_1_guide-fixture-febe08e3c445 · exact command or guided-token checks only
- l_1_guide-fixture-febe08e3c445 · generic instructions
- l_1_guide-725f17da7a86 · exact command or guided-token checks only
- l_1_guide-1487360391dc · exact command or guided-token checks only
- audit-users-logins-and-policy · exact command or guided-token checks only

## Group Management

Theory module m01. 18 runnable records and 0 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/groups/1 · Share access with Linux groups | WhyGive multiple people the same access by assigning it to one group. / Syntaxid [options] [user] reads identity and membership.-g selects the effective group ID.-G selects all group IDs.-n shows names with either fla / How it worksBash runs tools that query account databases, including /etc/group. A GID is a numeric group identifier. A primary group is the accou / Example and verificationid alice shows primary group alice and supplementary groups sudo and devs. Check the latter with groups alice, or inspect / Common mistakeBob’s first append gets Permission denied and exits 1. After an administrator adds devs, the retry starts a fresh Bob process with  **Examples** sudo -u bob bash -c 'echo note >> /srv/project/report.txt' · id alice · groups alice · getent group sudo · sudo usermod -aG devs bob | l_1_guide-fixture-4e784a373e4a, l_1_guide-fixture-9d5e61717ccf, l_1_guide-fixture-c4f5b893a7c8, l_1_guide-fixture-8fc0ee314e46, l_1_guide-3935fe2447ac | No linked file/state check. Exact examples without a linked reference solution: sudo -u bob bash -c 'echo note >> /srv/project/report.txt' · getent group sudo · sudo usermod -aG devs bob. Equivalent examples may exist. |
| #/groups/2 · Create a group and check its GID | WhyCreate a named group before assigning people or files to it. / Syntaxgroupadd [options] group-g GID requests a free number.-r selects the system-group range.-f accepts an existing name, which can hide a dupli / How it worksThe shell starts sudo, which authorizes groupadd. The tool writes a public record to /etc/group and a matching protected record to /e / Example and verificationIn a clean lab, sudo groupadd -g 2000 devs creates the group. getent group devs returns devs:x:2000:. Use grep devs /etc/ / Common mistakeA repeated sudo groupadd devs says group 'devs' already exists and exits 9. Inspect the existing group or start with a free name an **Examples** sudo groupadd devs · sudo groupadd -g 2000 devs · getent group devs · grep devs /etc/group · sudo groupadd -r svcjobs · getent group svcjobs | l_1_guide-d4895ca38304, l_1_guide-a4145c442407 | 2 with file/state checks. Exact examples without a linked reference solution: sudo groupadd devs · sudo groupadd -g 2000 devs · getent group devs · grep devs /etc/group · sudo groupadd -r svcjobs · getent group svcjobs. Equivalent examples may exist. |
| #/groups/3 · Add members and keep existing access | WhyAdd project access while keeping the access the account already has. / Syntaxusermod -aG group user updates supplementary memberships.-G sets the complete supplementary list.-a appends to that list.gpasswd -a user gr / How it worksThe tools update /etc/group and /etc/gshadow. A running shell keeps its current credentials. A fresh login reloads membership; newgrp / Example and verificationsudo usermod -aG devs bob keeps sudo and adds devs. Verify saved membership with id bob or groups bob, and check the shel / Common mistakesudo usermod -G devs bob exits 0 with no error message while removing sudo. Verify with id bob, restore the old list, then append.i **Examples** sudo usermod -G devs bob · id bob · sudo usermod -G sudo bob · sudo usermod -aG devs bob · groups bob · sudo gpasswd -d bob devs · sudo gpasswd -a bob devs · id · newgrp devs · id -gn | l_1_guide-fixture-b515f7f27463, l_1_guide-fixture-02c5edb0863c, l_1_guide-fixture-72048d2247cd, l_1_guide-fixture-29b61c828e3f, l_1_guide-fixture-662ae00a43b8, l_1_guide-fixture-87e4eac96071, l_1_guide-ca5aa719e0c5, audit-groups-session-groups | 5 with file/state checks. Exact examples without a linked reference solution: sudo usermod -G devs bob · id bob · sudo usermod -G sudo bob · sudo usermod -aG devs bob · groups bob · sudo gpasswd -d bob devs · sudo gpasswd -a bob devs · newgrp devs. Equivalent examples may exist. |
| #/groups/4 · Rename or renumber a group | WhyRename a team or align its group number across systems. / Syntaxgroupmod [options] group-n NAME changes the label.-g GID changes the number.ls -ln shows numeric ownership. find -gid locates paths by numb / How it worksThe shell starts groupmod with sudo privileges. It updates the group records. A file stores a numeric GID, so a rename resolves autom / Example and verificationRename devs and verify with getent group engineers. After renumbering, audit the old GID with find. If the full scan repo / Common mistakesudo groupmod -n sudo devs reports an existing name and exits 9. Use a free name. Review the paths before applying ownership change **Examples** sudo groupmod -n sudo devs · sudo groupmod -n engineers devs · getent group engineers · ls -l /srv/project/report.txt · sudo groupmod -g 2500 engineers · ls -ln /srv/project/report.txt · find / -gid 2000 2>/dev/null · find /srv/project -gid 2000 · sudo chgrp -R engineers /srv/project | l_1_guide-fixture-4a5454bebe8e | 1 with file/state checks. Exact examples without a linked reference solution: sudo groupmod -n sudo devs · sudo groupmod -n engineers devs · getent group engineers · ls -l /srv/project/report.txt · sudo groupmod -g 2500 engineers · ls -ln /srv/project/report.txt · find / -gid 2000 2>/dev/null · find /srv/project -gid 2000 · sudo chgrp -R engineers /srv/project. Equivalent examples may exist. |
| #/groups/5 · Build a shared project directory | WhyGive teammates a shared place to create and edit project files. / Syntaxmkdir path creates the directory. chgrp group path assigns its group.chmod 2770 path sets group inheritance; chmod g+w file adds file write / How it worksBash launches these tools and the kernel updates the directory’s group and mode. The leading 2 sets setgid, which makes new files inh / Example and verificationCompare drwxrwx--- with drwxrws--- using ls -ld. After Alice creates the report, ls -l shows alice devs. Add group write  / Common mistakeAlice cannot initially create a directory under /srv, and Bob’s first append to a mode-644 report also exits 1. Create the director **Examples** sudo -u alice mkdir /srv/project · sudo mkdir /srv/project · sudo chgrp devs /srv/project · sudo chmod 770 /srv/project · ls -ld /srv/project · sudo chmod 2770 /srv/project · sudo -u alice bash -c 'umask 022; touch /srv/project/report.txt' · ls -l /srv/project/report.txt · sudo -u bob bash -c 'echo note >> /srv/project/report.txt' · sudo -u alice chmod g+w /srv/project/report.txt · sudo -u carol bash -c 'echo note >> /srv/project/report.txt' · cat /srv/project/report.txt | c1-lab-groups | 1 with file/state checks. Exact examples without a linked reference solution: sudo -u alice mkdir /srv/project · sudo mkdir /srv/project · sudo chgrp devs /srv/project · sudo chmod 770 /srv/project · ls -ld /srv/project · sudo chmod 2770 /srv/project · sudo -u alice bash -c 'umask 022; touch /srv/project/report.txt' · ls -l /srv/project/report.txt · sudo -u bob bash -c 'echo note >> /srv/project/report.txt' · sudo -u alice chmod g+w /srv/project/report.txt · sudo -u carol bash -c 'echo note >> /srv/project/report.txt' · cat /srv/project/report.txt. Equivalent examples may exist. |
| #/groups/6 · Delete a group and audit its files | WhyRetire an unused group after checking which accounts and files depend on it. / Syntaxgroupdel group removes the local group.gpasswd -d user group removes a supplementary membership.find -group GROUP audits owned paths; ls -l / How it worksBash starts groupdel through sudo. The tool removes the group rows from /etc/group and /etc/gshadow. The kernel keeps the GIDs record / Example and verificationClear membership and audit the relevant filesystems with find / -group devs, substituting your group name. This lab retai / Common mistakesudo groupdel bob exits 8 because bob is his primary group. Keep that group or deliberately reassign the primary group first. On a  **Examples** sudo groupdel bob · sudo gpasswd -d bob engineers · find /srv/project -group engineers · sudo groupdel engineers · getent group engineers · ls -l /srv/project/report.txt | l_1_guide-fixture-382998440659 | 1 with file/state checks. Exact examples without a linked reference solution: sudo groupdel bob · sudo gpasswd -d bob engineers · find /srv/project -group engineers · sudo groupdel engineers · getent group engineers · ls -l /srv/project/report.txt. Equivalent examples may exist. |
| #/groups/7 · Follow a Linux group’s lifecycle | WhyFollow one group from its first member to safe retirement. / Syntaxgroupadd -g GID NAME creates it. usermod -aG GROUP USER appends membership.chgrp GROUP PATH assigns ownership. chmod 2770 PATH enables inhe / How it worksThe group commands update the account records. The file commands update the group and mode stored on the directory. Verify both befor / Example and verificationCreate devs, add Bob, share the directory, and rename the group. Reassign the directory, verify find -group engineers ret / Common mistakegpasswd -a exits 3 when the requested group is missing. Create it before adding members. **Examples** sudo gpasswd -a bob devs · sudo groupadd -g 2000 devs · sudo usermod -aG devs bob · sudo chgrp devs /srv/project · sudo chmod 2770 /srv/project · find /srv/project -group devs · sudo groupmod -n engineers devs · sudo gpasswd -d bob engineers · sudo chgrp root /srv/project · find /srv/project -group engineers · sudo groupdel engineers | None | No linked file/state check. Exact examples without a linked reference solution: sudo gpasswd -a bob devs · sudo groupadd -g 2000 devs · sudo usermod -aG devs bob · sudo chgrp devs /srv/project · sudo chmod 2770 /srv/project · find /srv/project -group devs · sudo groupmod -n engineers devs · sudo gpasswd -d bob engineers · sudo chgrp root /srv/project · find /srv/project -group engineers · sudo groupdel engineers. Equivalent examples may exist. |

Review flags

- l_1_guide-fixture-4e784a373e4a · exact command or guided-token checks only
- l_1_guide-fixture-4e784a373e4a · generic instructions
- l_1_guide-fixture-9d5e61717ccf · exact command or guided-token checks only
- l_1_guide-fixture-9d5e61717ccf · generic instructions
- l_1_guide-fixture-c4f5b893a7c8 · exact command or guided-token checks only
- l_1_guide-fixture-c4f5b893a7c8 · generic instructions
- l_1_guide-fixture-8fc0ee314e46 · exact command or guided-token checks only
- l_1_guide-fixture-8fc0ee314e46 · generic instructions
- l_1_guide-3935fe2447ac · exact command or guided-token checks only
- l_1_guide-fixture-b515f7f27463 · exact command or guided-token checks only
- l_1_guide-fixture-b515f7f27463 · generic instructions
- l_1_guide-fixture-02c5edb0863c · generic instructions
- l_1_guide-fixture-72048d2247cd · generic instructions
- l_1_guide-fixture-29b61c828e3f · generic instructions
- l_1_guide-fixture-662ae00a43b8 · generic instructions
- l_1_guide-fixture-4a5454bebe8e · generic instructions
- l_1_guide-fixture-382998440659 · generic instructions
- l_1_guide-fixture-87e4eac96071 · exact command or guided-token checks only
- l_1_guide-fixture-87e4eac96071 · generic instructions
- l_1_guide-ca5aa719e0c5 · exact command or guided-token checks only

## File Permissions

Theory module m03. 40 runnable records and 6 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/permissions/1 · Read the permissions on a file | WhyRead a file’s permissions to see which users can use it. / Syntaxls [options] path reads the file entry.-l shows mode, links, owner, group, size and modification time.-d shows a directory entry itself.-n  / How it worksThe shell runs ls and the kernel supplies metadata. A mode records the file type and permissions. The owner is the account that owns  / Example and verificationls -l report.txt shows -rw-r--r--. The dash marks a regular file, Alice gets rw-, and Bob and Carol get r-- through diffe / Common mistakeBob’s first append returns exit 1 and Permission denied. Alice adds group write with chmod g+w; Bob’s successful retry verifies the **Examples** echo "edit" >> report.txt · ls -l report.txt · chmod g+w report.txt | l_3_guide-37db561369b3, l_3_guide-fixture-47ca41130a36, l_3_guide-fixture-b048e63d6860, l_3_guide-fixture-7dc3501d1f5e, l_3_guide-6c79deae4a4d, l_3_guide-e90b44860144, l_3_guide-fixture-168a890c79e2, l_3_guide-e0512edbadf8 | 5 with file/state checks. Exact examples without a linked reference solution: echo "edit" >> report.txt · ls -l report.txt · chmod g+w report.txt. Equivalent examples may exist. |
| #/permissions/2 · Trace a permission denied error | WhyFind which permission check actually blocks an operation. / Syntaxid [user] shows identity and membership.ls -l path shows file permissions.ls -d path selects a directory itself.chmod g+w file adds group w / How it worksBash must open a redirect target before echo can write. The kernel checks the first matching file class and search access on each par / Example and verificationUse id bob and ls -l report.txt to verify Bob is in devs and the group has r--. After adding group write, retry the appen / Common mistakeBob’s file append and the directory read each return exit 1 with Permission denied. The first requires the file’s group write bit,  **Examples** echo "edit" >> report.txt · id bob · ls -l report.txt · chmod g+w report.txt · cat /srv/project/x · sudo chmod g+x /srv/project | l_3_guide-fixture-6ca877e1d745, l_3_guide-e19b02046495, l_3_guide-82b0e000143d | No linked file/state check. Exact examples without a linked reference solution: echo "edit" >> report.txt · id bob · ls -l report.txt · chmod g+w report.txt · cat /srv/project/x · sudo chmod g+x /srv/project. Equivalent examples may exist. |
| #/permissions/3 · Change file permissions with chmod | WhyGrant the specific permissions someone needs to work with a file or directory. / Syntaxchmod [options] mode path changes permission bits.g+w adds group write.u-x removes owner execute.o-rwx clears others’ access.a=r sets all c / How it worksThe shell passes the requested change to chmod. The kernel verifies ownership or privilege and stores the new mode. A numeric mode se / Example and verificationAlice runs chmod g+w report.txt to get 664 and uses stat -c "%A %a" report.txt to verify mode 640 after setting it. Commo / Common mistakeBob gets exit 1 and Operation not permitted when he tries to change Alice’s file. Use the owner or an authorized administrator. A s **Examples** chmod g+w report.txt · chmod 755 deploy.sh · chmod u-x deploy.sh · chmod o-rwx report.txt · chmod a=r report.txt · chmod 640 report.txt · stat -c "%A %a" report.txt · ls -l report.txt · chmod 600 lab.key · chmod 700 private · chmod -R 777 sandbox-tree · chmod 755 sandbox-tree · touch sandbox-tree/bob.txt · chmod 770 sandbox-tree · chmod 660 sandbox-tree/report.txt · stat -c "%A %a" sandbox-tree sandbox-tree/report.txt | l_3_guide-fixture-7e9d0af1cd1e, l_3_guide-fixture-9c06f2d7e6f9, l_3_guide-fixture-51ce2c6d9ca7, l_3_guide-fixture-3f0061841dac, l_3_guide-fixture-dc1cfd3f3d9e, l_3_guide-fixture-85762b6971d8, l_3_guide-fixture-546baa1872df, l_3_guide-fixture-bfc67859c235, l_3_guide-fixture-1f8f9e0ce7d3, l_3_guide-fixture-a06e59a9e70f, l_3_guide-fixture-6aa2365d85a0, l_3_guide-fixture-dd0b7d538c4f, l_3_guide-73221c797aef | 10 with file/state checks. Exact examples without a linked reference solution: chmod g+w report.txt · chmod u-x deploy.sh · chmod o-rwx report.txt · chmod a=r report.txt · chmod 640 report.txt · stat -c "%A %a" report.txt · ls -l report.txt · chmod 600 lab.key · chmod 700 private · chmod -R 777 sandbox-tree · chmod 755 sandbox-tree · touch sandbox-tree/bob.txt · chmod 770 sandbox-tree · chmod 660 sandbox-tree/report.txt · stat -c "%A %a" sandbox-tree sandbox-tree/report.txt. Equivalent examples may exist. |
| #/permissions/4 · Run a script and diagnose failures | WhyRun a script and recognize whether Bash found it. / Syntax./script runs an explicit relative path.bash script reads the file as input.chmod u+x script adds owner execute.head -n 1 script reads the  / How it worksFor an explicit path, the kernel checks execute permission and reads the shebang, which is the interpreter directive on the first lin / Example and verificationbash deploy.sh works with the existing read permission. Make it executable with chmod u+x deploy.sh, then verify ./deploy / Common mistake./deploy.sh reports Permission denied and exits 126 when execution is blocked. A bare deploy.sh reports command not found and exits **Examples** ./deploy.sh · bash deploy.sh · head -n 1 deploy.sh · chmod u+x deploy.sh · deploy.sh · PATH="$PATH:$PWD" deploy.sh · PATH="$PATH:$PWD" command -v deploy.sh | None | No linked file/state check. Exact examples without a linked reference solution: ./deploy.sh · bash deploy.sh · head -n 1 deploy.sh · chmod u+x deploy.sh · deploy.sh · PATH="$PATH:$PWD" deploy.sh · PATH="$PATH:$PWD" command -v deploy.sh. Equivalent examples may exist. |
| #/permissions/5 · Change the owner and group of a file | WhyHand a file to a new owner or align its group access. / Syntaxchown [options] owner[:group] path sets ownership.chown :group path changes only the group.chgrp [options] group path explicitly sets the g / How it worksThe shell runs chown or chgrp to resolve names to IDs and request the metadata change. Transferring ownership requires privilege. A f / Example and verificationTransfer the report with sudo chown bob:devs report.txt. Verify bob:devs with stat -c "%A %a %U:%G" on the report and the / Common mistakechgrp qa report.txt reports Operation not permitted and exits 1 when Alice is outside qa. Bob’s permitted group change uses one of  **Examples** chgrp qa report.txt · chown bob report.txt · sudo chown bob report.txt · sudo chown bob:devs report.txt · chgrp bob report.txt · sudo chown :devs report.txt · sudo chgrp devs report.txt · sudo chown -R bob:devs sandbox-tree · stat -c "%A %a %U:%G" report.txt sandbox-tree sandbox-tree/report.txt | l_3_guide-fixture-390b9979b628, l_3_guide-fixture-80ae78a0e259, l_3_guide-fixture-af54017b01f7, l_3_guide-fixture-b744b3cce882, l_3_guide-fixture-6f07ac0d10f7, l_3_guide-fixture-49695ff64626, l_3_guide-fixture-4612a6a01f34, l_3_guide-fixture-3e62a8ec40d1, asgn_3_1 | 7 with file/state checks. Exact examples without a linked reference solution: chgrp qa report.txt · chown bob report.txt · sudo chown bob report.txt · sudo chown bob:devs report.txt · chgrp bob report.txt · sudo chown :devs report.txt · sudo chgrp devs report.txt · sudo chown -R bob:devs sandbox-tree · stat -c "%A %a %U:%G" report.txt sandbox-tree sandbox-tree/report.txt. Equivalent examples may exist. |
| #/permissions/6 · Set defaults and read special bits | WhyChoose safe permissions for new files and recognize special permission bits. / Syntaxumask [octal-mask] reads or sets the shell’s creation mask.stat -c "%A %a %n" path formats mode and name.chmod 2775 directory enables direc / How it worksThe umask clears selected bits from the modes requested by new-file and directory commands, typically 666 and 777. Setuid can run a b / Example and verificationumask prints 0022, and stat verifies a new file at 644 and a directory at 755. A mask of 077 creates a private file at 60 / Common mistakeumask 089 returns exit 1 because octal digits stop at 7. Use a valid mask and check a newly created entry. A broad setuid scan can  **Examples** umask 089 · umask · touch new.txt · mkdir newdir · stat -c "%A %a %n" new.txt newdir · umask 077 · touch private.txt; stat -c "%A %a" private.txt · umask 002 · touch team.txt; stat -c "%A %a" team.txt · stat -c "%A %a %n" /usr/bin/passwd · sudo chmod 2775 /srv/project; stat -c "%A %a %n" /srv/project · stat -c "%A %a %n" /tmp · find / -perm -4000 2>/dev/null · find /usr/bin -perm -4000 -name passwd | l_3_guide-ed82910a435e, l_3_guide-8549ef5c4a6e, l_3_guide-b54685672214, l_3_guide-f43c47e17fbc, l_3_guide-cd079cda45ae, audit-permissions-special-display | 2 with file/state checks. Exact examples without a linked reference solution: umask 089 · touch new.txt · mkdir newdir · stat -c "%A %a %n" new.txt newdir · touch private.txt; stat -c "%A %a" private.txt · umask 002 · touch team.txt; stat -c "%A %a" team.txt · stat -c "%A %a %n" /usr/bin/passwd · sudo chmod 2775 /srv/project; stat -c "%A %a %n" /srv/project · stat -c "%A %a %n" /tmp · find / -perm -4000 2>/dev/null · find /usr/bin -perm -4000 -name passwd. Equivalent examples may exist. |
| #/permissions/7 · Debug a permission error in three checks | WhyResolve a permission error by checking identity, the file and its path. / Syntaxid reports the current user and groups.ls -l path shows file mode and ownership.namei -l path checks permissions on every path component. / How it worksThe shell asks the kernel to reach and open a path. The kernel checks search permission on each parent and the requested access on th / Example and verificationCreate the report at 644, add group write, transfer it to Bob and add owner execute. Verify identity with id, the report  / Common mistakeThe first read returns exit 1 and Permission denied because the parent is missing search access for the group. Fix that directory’s **Examples** cat /srv/project/report.txt · sudo chmod g+x /srv/project · umask 022; touch /srv/project/report.txt · chmod g+w /srv/project/report.txt · sudo chown bob:devs /srv/project/report.txt · chmod u+x /srv/project/report.txt · id · ls -l /srv/project/report.txt · namei -l /srv/project/report.txt | audit-permissions-acl-mask | 1 with file/state checks. Exact examples without a linked reference solution: cat /srv/project/report.txt · sudo chmod g+x /srv/project · umask 022; touch /srv/project/report.txt · chmod g+w /srv/project/report.txt · sudo chown bob:devs /srv/project/report.txt · chmod u+x /srv/project/report.txt · id · ls -l /srv/project/report.txt · namei -l /srv/project/report.txt. Equivalent examples may exist. |

Review flags

- l_3_guide-37db561369b3 · exact command or guided-token checks only
- l_3_guide-fixture-7e9d0af1cd1e · generic instructions
- l_3_guide-fixture-9c06f2d7e6f9 · exact command or guided-token checks only
- l_3_guide-fixture-9c06f2d7e6f9 · generic instructions
- l_3_guide-fixture-51ce2c6d9ca7 · generic instructions
- l_3_guide-fixture-3f0061841dac · generic instructions
- l_3_guide-fixture-dc1cfd3f3d9e · generic instructions
- l_3_guide-fixture-85762b6971d8 · generic instructions
- l_3_guide-fixture-546baa1872df · generic instructions
- l_3_guide-fixture-bfc67859c235 · generic instructions
- l_3_guide-fixture-1f8f9e0ce7d3 · exact command or guided-token checks only
- l_3_guide-fixture-1f8f9e0ce7d3 · generic instructions
- l_3_guide-fixture-a06e59a9e70f · generic instructions
- l_3_guide-fixture-6aa2365d85a0 · exact command or guided-token checks only
- l_3_guide-fixture-6aa2365d85a0 · generic instructions
- l_3_guide-fixture-dd0b7d538c4f · generic instructions
- l_3_guide-fixture-390b9979b628 · generic instructions
- l_3_guide-fixture-80ae78a0e259 · generic instructions
- l_3_guide-fixture-af54017b01f7 · generic instructions
- l_3_guide-fixture-b744b3cce882 · generic instructions
- l_3_guide-fixture-47ca41130a36 · generic instructions
- l_3_guide-fixture-b048e63d6860 · generic instructions
- l_3_guide-fixture-7dc3501d1f5e · generic instructions
- l_3_guide-fixture-6f07ac0d10f7 · generic instructions
- l_3_guide-fixture-49695ff64626 · generic instructions
- l_3_guide-fixture-4612a6a01f34 · exact command or guided-token checks only
- l_3_guide-fixture-4612a6a01f34 · generic instructions
- l_3_guide-fixture-3e62a8ec40d1 · exact command or guided-token checks only
- l_3_guide-fixture-3e62a8ec40d1 · generic instructions
- l_3_guide-ed82910a435e · exact command or guided-token checks only
- l_3_guide-8549ef5c4a6e · exact command or guided-token checks only
- l_3_guide-f43c47e17fbc · exact command or guided-token checks only
- l_3_guide-fixture-6ca877e1d745 · exact command or guided-token checks only
- l_3_guide-fixture-6ca877e1d745 · generic instructions
- l_3_guide-e19b02046495 · exact command or guided-token checks only
- l_3_guide-fixture-168a890c79e2 · exact command or guided-token checks only
- l_3_guide-fixture-168a890c79e2 · generic instructions
- l_3_guide-e0512edbadf8 · exact command or guided-token checks only
- l_3_guide-82b0e000143d · exact command or guided-token checks only
- l_3_guide-cd079cda45ae · exact command or guided-token checks only

## Process Management

Theory module m04. 59 runnable records and 4 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/processes/1 · What is a Linux process? | A process is a running instance of a program. Linux gives it a PID, records its owner and parent, and tracks its state. / On this host systemd is PID 1. Bash can start child processes, and the kernel’s scheduler shares CPU time among runnable processes. **Examples** ps -p 1 -o pid,comm · ps -p 2817 -o pid,ppid,user,stat,comm · ps -p 3120 -o pid,ppid,user,stat,comm · ps -p 1,2817,3120 -o pid,ppid,user,stat,comm | learn-processes-1, l_4_guide-be534e77eb43, l_4_guide-9b4f4002fc8f, l_4_guide-985e4a82da00, l_4_guide-33676fbcd417, l_4_guide-05d1ae66553c, l_4_guide-504b15ab4483, l_4_guide-eedc33abadc0, l_4_guide-62ba9ee8e608, l_4_guide-43362a01b6a3, l_4_guide-a4dfbcbb326f, l_4_guide-f7177e1dd47f, l_4_guide-7b4247436ec4, l_4_guide-5509620cb3bc, l_4_guide-9b1aab80daf7, l_4_guide-46c39d41f0bc, l_4_guide-524af229ce62, l_4_guide-947bf41240ad, l_4_guide-7a42fa3bfc66, l_4_guide-891dc8640f12, l_4_guide-262ce74908ce, l_4_guide-21b91b69066a | 7 with file/state checks. Exact examples without a linked reference solution: ps -p 1 -o pid,comm. Equivalent examples may exist. |
| #/processes/2 · Read a process snapshot with ps | ps reads the process table once. ps aux adds a system-wide view with CPU and memory columns. ps -ef --forest adds a parent-child tree. / Use pgrep -a when you know the executable name. Sort a full snapshot with --sort=-%cpu to bring the larger lifetime CPU averages to the top. / Read /proc/3120/status for a process’s name, PID, parent and state. The file can disappear if the process exits. A zombie already exited and is a **Examples** ps · ps aux · ps -ef --forest · pgrep -a python · ps aux --sort=-%cpu | learn-processes-2, l_4_guide-588c8c949295, l_4_guide-749e3ea435c2, l_4_guide-11b09d9c4b0c, l_4_guide-39c8653902c6, l_4_guide-92c70cbe1ca8, l_4_guide-753ec0da56ff, l_4_guide-6e4f2f734899, l_4_guide-feceb7e59297, l_4_guide-f32719260376, l_4_guide-cb2b32e9de88, l_4_guide-1a7242968133, ptask_4_1 | No linked file/state check. Every exact example has a linked reference. |
| #/processes/3 · Read the live view in top | top refreshes a host summary and a process table. Load average shows demand over 1, 5 and 15 minutes. CPU and memory figures answer different que / In interactive top, press P for CPU, M for memory and q to quit. htop is an alternative if installed. The lab uses batch samples to make each vie / Linux load averages include runnable tasks and tasks in uninterruptible sleep. free -h distinguishes total and available memory, and uptime gives **Examples** top -b -n 1 · top -b -n 1 -o %MEM · top -b -n 1 -o %CPU · top -b -n 1 -p 3120 | learn-processes-3, l_4_guide-a088b862d0c1, l_4_guide-138ed6b1e9f9, l_4_guide-cfe6a020b922 | No linked file/state check. Every exact example has a linked reference. |
| #/processes/4 · Stop a process with signals | Send SIGTERM first with kill PID so a process can clean up. Exit 0 means delivery succeeded. Check the process table to see whether the target ex / If an identified process has to be stopped immediately, kill -9 sends SIGKILL and skips cleanup. Preview name matches before using pkill or Linux / kill -l lists signals. STOP cannot be caught and pauses a process until CONT. SIGHUP can trigger a reload if the daemon implements it. Bash conve **Examples** ps -p 3120 -o pid,comm · kill 3120 · ps -p 3120 · kill -TERM 3301 · ps -p 3301 -o pid,stat,comm · kill -9 3301 · ps -p 3301 · pgrep -ax sleep · pkill -TERM -x sleep · killall -TERM gzip · ps -p 2321 | learn-processes-4, l_4_guide-fixture-93ea5a3a15ac, l_4_guide-fixture-5c2213eb1e3a, l_4_guide-fixture-63461201a5b4, l_4_guide-fixture-2949f053ef83, l_4_guide-fixture-f54a51f63641, l_4_guide-fixture-18030f2e0dfe, l_4_guide-b21f6e9a980a, l_4_guide-a74edabaac82, audit-processes-stop-and-resume | 8 with file/state checks. Every exact example has a linked reference. |
| #/processes/5 · Adjust scheduling weight with nice | nice starts a new command with an adjustment. renice changes an existing process. A larger nice value typically gives ordinary tasks less CPU wei / The NI column is niceness. PR in top is the displayed scheduler priority. An ordinary process owner can usually lower its own priority by increas / Normal nice values range from −20 to 19. Lower values generally need extra privilege. Niceness changes CPU scheduling weight under contention. **Examples** ps -p 3301 -o pid,ni,comm · nice -n 10 sleep 300 & · ps -p 3302 -o pid,ni,comm · renice -n 15 -p 3301 · ps -p 3301 -o pid,ni,pri,comm · top -b -n 1 -p 3301 | learn-processes-5, l_4_guide-fixture-df0b53d4b440, ptask_4_3 | 3 with file/state checks. Exact examples without a linked reference solution: ps -p 3301 -o pid,ni,comm. Equivalent examples may exist. |
| #/processes/6 · Control jobs in your Bash session | Append & to start a background job. jobs -l shows job numbers and PIDs. fg %1 gives job 1 the terminal; Ctrl+Z suspends it so bg %1 can resume it / nohup makes the command ignore hangup and redirects terminal output if needed. Use & separately to background it. The lab models job states witho / $$ gives the shell PID and $! the last background PID. disown removes a job from Bash’s job table while the process continues. Use ulimit -n to i **Examples** jobs · jobs -l · sleep 300 & · fg %1 · bg %1 · nohup sleep 300 & | learn-processes-6, l_4_guide-ed9464808e92, l_4_guide-2f3f7dcdc273, l_4_guide-44414c602f04, ptask_4_2, audit-processes-background-pid | 4 with file/state checks. Every exact example has a linked reference. |
| #/processes/7 · Find, inspect, adjust, and stop | The Python worker is busy. Locate it with pgrep, then inspect only that PID with top. / If it should keep working, adjust its niceness and verify the change. If it should stop, send TERM and check the PID again. Next, learn how syste **Examples** ps aux --sort=-%cpu · pgrep -ax python · top -b -n 1 -p 3120 · renice -n 10 -p 3120 · ps -p 3120 -o pid,ni,%cpu,comm · kill 3120 · ps -p 3120 | learn-processes-7 | 1 with file/state checks. Exact examples without a linked reference solution: ps aux --sort=-%cpu. Equivalent examples may exist. |

Review flags

- learn-processes-1 · exact command or guided-token checks only
- learn-processes-2 · exact command or guided-token checks only
- learn-processes-3 · exact command or guided-token checks only
- l_4_guide-588c8c949295 · exact command or guided-token checks only
- l_4_guide-749e3ea435c2 · exact command or guided-token checks only
- l_4_guide-11b09d9c4b0c · exact command or guided-token checks only
- l_4_guide-39c8653902c6 · exact command or guided-token checks only
- l_4_guide-92c70cbe1ca8 · exact command or guided-token checks only
- l_4_guide-753ec0da56ff · exact command or guided-token checks only
- l_4_guide-6e4f2f734899 · exact command or guided-token checks only
- l_4_guide-feceb7e59297 · exact command or guided-token checks only
- l_4_guide-f32719260376 · exact command or guided-token checks only
- l_4_guide-cb2b32e9de88 · exact command or guided-token checks only
- l_4_guide-a088b862d0c1 · exact command or guided-token checks only
- l_4_guide-138ed6b1e9f9 · exact command or guided-token checks only
- l_4_guide-cfe6a020b922 · exact command or guided-token checks only
- l_4_guide-9b4f4002fc8f · exact command or guided-token checks only
- l_4_guide-fixture-93ea5a3a15ac · generic instructions
- l_4_guide-fixture-5c2213eb1e3a · generic instructions
- l_4_guide-fixture-63461201a5b4 · generic instructions
- l_4_guide-fixture-2949f053ef83 · generic instructions
- l_4_guide-fixture-f54a51f63641 · generic instructions
- l_4_guide-fixture-18030f2e0dfe · generic instructions
- l_4_guide-b21f6e9a980a · exact command or guided-token checks only
- l_4_guide-985e4a82da00 · exact command or guided-token checks only
- l_4_guide-2f3f7dcdc273 · exact command or guided-token checks only
- l_4_guide-44414c602f04 · exact command or guided-token checks only
- l_4_guide-fixture-df0b53d4b440 · generic instructions
- l_4_guide-62ba9ee8e608 · exact command or guided-token checks only
- l_4_guide-a4dfbcbb326f · exact command or guided-token checks only
- l_4_guide-f7177e1dd47f · exact command or guided-token checks only
- l_4_guide-7b4247436ec4 · exact command or guided-token checks only
- l_4_guide-5509620cb3bc · exact command or guided-token checks only
- l_4_guide-9b1aab80daf7 · exact command or guided-token checks only
- l_4_guide-46c39d41f0bc · exact command or guided-token checks only
- l_4_guide-1a7242968133 · exact command or guided-token checks only
- l_4_guide-a74edabaac82 · exact command or guided-token checks only
- l_4_guide-947bf41240ad · exact command or guided-token checks only
- l_4_guide-7a42fa3bfc66 · exact command or guided-token checks only
- l_4_guide-891dc8640f12 · exact command or guided-token checks only
- l_4_guide-262ce74908ce · exact command or guided-token checks only
- l_4_guide-21b91b69066a · exact command or guided-token checks only
- ptask_4_1 · exact command or guided-token checks only
- ptask_4_1 · same solution and fixture as l_4_guide-39c8653902c6

## Service Management

Theory module m08. 54 runnable records and 5 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/services/1 · How systemd manages services | A service is a unit that tells systemd how to run or supervise a program. Many services run daemons such as nginx, sshd or cron without an open t / A process is a running instance with a PID. A unit is a resource the manager tracks. Units include .service, .socket, .timer, .target and .mount. / This Ubuntu 24.04 fixture reports systemd 255. Other supported distributions use different versions. service is a legacy interface for SysV scrip **Examples** systemctl --version · ps -p 1 -o pid,comm · systemctl list-units --type=service --state=running \| head -4 · systemctl show nginx -p MainPID --value | learn-services-1, l_8_guide-8f6dea7fe831, l_8_guide-deb7334407f8, l_8_guide-4f2918ef88d9, l_8_guide-d71ce0808972, l_8_guide-390df6165179, l_8_guide-3cc7714976e9, l_8_guide-482b440ad0ef, l_8_guide-0f9e09b1e853, l_8_guide-293b040ff657, l_8_guide-92315f8be0d5, l_8_guide-a2d64524cbc7, l_8_guide-e14eaa69e492, l_8_guide-f378d312f299, l_8_guide-e4be6749896a, l_8_guide-1eb4f4faeda6 | 5 with file/state checks. Exact examples without a linked reference solution: systemctl --version · systemctl list-units --type=service --state=running \| head -4 · systemctl show nginx -p MainPID --value. Equivalent examples may exist. |
| #/services/2 · Read and stop a service | systemctl status nginx shows which unit file was loaded, the current state, the main PID, the cgroup and recent log lines. The example uses ● for / is-active is a short state check for scripts. It exits 0 when active and 3 when inactive or failed. Read-only checks usually work as a normal use **Examples** systemctl status nginx · systemctl is-active nginx · systemctl stop nginx · sudo systemctl stop nginx | learn-services-2, learn-services-3, l_8_guide-85bea6219617, l_8_guide-7e5dbf115f0c, l_8_guide-fixture-072554d0b9fe, ptask_8_1, asgn_8_1 | 4 with file/state checks. Exact examples without a linked reference solution: systemctl stop nginx. Equivalent examples may exist. |
| #/services/3 · Start, reload or restart nginx | start launches a stopped service. restart stops and starts it, replacing the main process and potentially interrupting connections. try-restart o / A supported reload applies configuration without replacing the main process. Run sudo nginx -t before reloading, then check status. reload-or-res **Examples** sudo systemctl start nginx · sudo systemctl stop nginx · sudo systemctl start test-web · systemctl show nginx -p MainPID --value · sudo nginx -t · sudo systemctl reload nginx · sudo systemctl restart nginx · sudo systemctl try-restart nginx · sudo systemctl reload-or-restart nginx | learn-services-4, learn-services-5, l_8_guide-7f4d89f8ace5, l_8_guide-a788c3cbc125 | 4 with file/state checks. Exact examples without a linked reference solution: sudo systemctl stop nginx · sudo systemctl start test-web · sudo systemctl reload-or-restart nginx. Equivalent examples may exist. |
| #/services/4 · Separate running now from boot | start runs the service now. enable installs a symlink so the configured target requests it when activated, usually at boot. Enabled units can sti / enable --now both enables and starts. disable removes enablement links and leaves the current process alone unless you add --now. A mask blocks a / systemctl get-default reports the boot target, commonly multi-user.target on servers and graphical.target on desktops. It reports the configured  **Examples** sudo systemctl start nginx · systemctl is-enabled nginx · sudo systemctl enable nginx · readlink /etc/systemd/system/multi-user.target.wants/nginx.service · sudo systemctl stop nginx · systemctl is-active nginx · sudo systemctl disable nginx · sudo systemctl enable --now nginx · sudo systemctl mask --now nginx · sudo systemctl unmask nginx | learn-services-6, learn-services-7, l_8_guide-a6979db946b9, l_8_guide-9d1fd5d312f1, l_8_guide-73ae76b38314, l_8_guide-eb3aed83e1ec, audit-services-boot-target | 6 with file/state checks. Exact examples without a linked reference solution: sudo systemctl stop nginx. Equivalent examples may exist. |
| #/services/5 · Find a service error in the journal | The systemd journal stores structured records in binary files. journalctl -u nginx filters them by unit. Use -n 20 for the latest twenty lines or / Combine filters such as --since "10 min ago", -p err and -b for this boot. --no-pager writes directly to the terminal, and -o short-iso shows tim **Examples** sudo journalctl -u nginx · sudo journalctl -u nginx -n 4 · sudo journalctl -u nginx -n 20 · sudo journalctl -u nginx -n 10 · sudo journalctl -u nginx --since "10 min ago" · sudo journalctl -u nginx -p err -b --no-pager · sudo journalctl -u nginx -n 2 -o short-iso · sudo journalctl -u nginx -f | learn-services-8, learn-services-9, l_8_guide-58f90efc3da9, l_8_guide-26d987f7fcb7, l_8_guide-02ea0750fd35, l_8_guide-bc73d14fb6ef, l_8_guide-249e43c1818b, l_8_guide-eb51c08620cd, l_8_guide-927b949704f9, l_8_guide-8ef5bde94143, l_8_guide-35805e359cd4, l_8_guide-d69dfbedcb67, l_8_guide-60cb316ebe0b, l_8_guide-b30f0fb95752, l_8_guide-af9def2062f5, l_8_guide-51fb59b01d51, l_8_guide-367e84c20f45 | No linked file/state check. Exact examples without a linked reference solution: sudo journalctl -u nginx · sudo journalctl -u nginx -n 4 · sudo journalctl -u nginx -n 20 · sudo journalctl -u nginx --since "10 min ago" · sudo journalctl -u nginx -n 2 -o short-iso · sudo journalctl -u nginx -f. Equivalent examples may exist. |
| #/services/6 · Install a local service unit | Packages install unit files under /lib/systemd/system or /usr/lib/systemd/system. A same-named administrator unit under /etc/systemd/system takes / Use [Unit] to describe the unit and order it after network.target. After= sets order when both units are started. Requires= pulls in a dependency **Examples** systemctl status myapp · sudo cp myapp.service /etc/systemd/system/myapp.service · systemd-analyze verify /etc/systemd/system/myapp.service · sudo systemctl daemon-reload · systemctl cat myapp · sudo systemctl enable --now myapp · systemctl is-active myapp · systemctl is-enabled myapp | learn-services-10, learn-services-11 | 2 with file/state checks. Every exact example has a linked reference. |
| #/services/7 · Restore a failed web service | The website is down. Check systemctl status nginx first. Then use journalctl -u nginx -n 20 to find the startup error. This lab has a known test  / Confirm the listener’s identity before stopping it. Start nginx again, enable it for the boot target, verify both states, then use curl -I localh / Plan host shutdown with affected users first. systemctl reboot restarts the host and systemctl poweroff turns it off. shutdown can schedule an op **Examples** systemctl status nginx · sudo journalctl -u nginx -n 20 · systemctl status test-web · sudo systemctl stop test-web · sudo systemctl start nginx · sudo systemctl enable nginx · systemctl is-active nginx && systemctl is-enabled nginx · curl -I localhost | learn-services-12 | 1 with file/state checks. Every exact example has a linked reference. |

Review flags

- learn-services-1 · exact command or guided-token checks only
- learn-services-2 · exact command or guided-token checks only
- learn-services-8 · exact command or guided-token checks only
- learn-services-9 · exact command or guided-token checks only
- l_8_guide-8f6dea7fe831 · exact command or guided-token checks only
- l_8_guide-85bea6219617 · exact command or guided-token checks only
- l_8_guide-4f2918ef88d9 · exact command or guided-token checks only
- l_8_guide-d71ce0808972 · exact command or guided-token checks only
- l_8_guide-390df6165179 · exact command or guided-token checks only
- l_8_guide-3cc7714976e9 · exact command or guided-token checks only
- l_8_guide-482b440ad0ef · exact command or guided-token checks only
- l_8_guide-58f90efc3da9 · exact command or guided-token checks only
- l_8_guide-26d987f7fcb7 · exact command or guided-token checks only
- l_8_guide-02ea0750fd35 · exact command or guided-token checks only
- l_8_guide-bc73d14fb6ef · exact command or guided-token checks only
- l_8_guide-249e43c1818b · exact command or guided-token checks only
- l_8_guide-eb51c08620cd · exact command or guided-token checks only
- l_8_guide-927b949704f9 · exact command or guided-token checks only
- l_8_guide-8ef5bde94143 · exact command or guided-token checks only
- l_8_guide-35805e359cd4 · exact command or guided-token checks only
- l_8_guide-a2d64524cbc7 · exact command or guided-token checks only
- l_8_guide-e14eaa69e492 · exact command or guided-token checks only
- l_8_guide-d69dfbedcb67 · exact command or guided-token checks only
- l_8_guide-60cb316ebe0b · exact command or guided-token checks only
- l_8_guide-b30f0fb95752 · exact command or guided-token checks only
- l_8_guide-af9def2062f5 · exact command or guided-token checks only
- l_8_guide-fixture-072554d0b9fe · exact command or guided-token checks only
- l_8_guide-fixture-072554d0b9fe · generic instructions
- l_8_guide-51fb59b01d51 · exact command or guided-token checks only
- l_8_guide-e4be6749896a · exact command or guided-token checks only
- l_8_guide-1eb4f4faeda6 · exact command or guided-token checks only
- l_8_guide-367e84c20f45 · exact command or guided-token checks only
- audit-services-boot-target · exact command or guided-token checks only

## Package Management

Theory module m05. 40 runnable records and 5 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/packages/1 · How packages reach your system | A package bundles software files, a version, dependency metadata, and sometimes scripts that run during installation or removal. A repository pub / Ubuntu and Debian use APT with dpkg and .deb archives. Fedora, RHEL and Rocky use DNF with RPM and .rpm. Package managers use trusted repository  / A PPA is a third-party Ubuntu package source. Check its publisher and release support before enabling it, and use a keyring scoped to that source **Examples** cat /etc/os-release \| head -1 · apt --version · cat /etc/apt/sources.list.d/ubuntu.sources · apt show nginx · dpkg --version | learn-packages-1, l_5_guide-45b32a87156f, l_5_guide-a908b1dadcfe, l_5_guide-e89618f81694, l_5_guide-d6fde8a4f4a4, l_5_guide-e108a587e500, l_5_guide-d83f97af7bc2, l_5_guide-14b05039afab, l_5_guide-9be9efb6d7a5 | 2 with file/state checks. Exact examples without a linked reference solution: cat /etc/apt/sources.list.d/ubuntu.sources. Equivalent examples may exist. |
| #/packages/2 · Refresh the index, then upgrade | sudo apt update fetches and verifies repository metadata. It changes the local package lists and leaves installed versions alone. Then apt list - / sudo apt upgrade applies eligible updates and can install new dependencies. It keeps installed packages in place. full-upgrade may remove package / Permission errors mean the process cannot open a lock. A lock held by a running APT or dpkg process means another transaction is in progress. Che **Examples** apt update · sudo apt update · apt list --upgradable · sudo apt upgrade -y · sudo apt full-upgrade -y · sudo apt-mark hold curl · apt-mark showhold | learn-packages-2, learn-packages-3, l_5_guide-e53b2dce56a0, l_5_guide-d0b988022503, l_5_guide-d69fb511a824, l_5_guide-84687e7ae58f, l_5_guide-bd7e47ff8bfa, l_5_guide-04ae530aba0b, asgn_5_1, audit-packages-active-lock | 5 with file/state checks. Exact examples without a linked reference solution: apt update. Equivalent examples may exist. |
| #/packages/3 · Find, inspect and install nginx | Use apt search to find names and apt show to read the candidate version, description and dependencies. Use apt-cache policy nginx to compare the  / APT resolves dependencies before dpkg writes files and updates its database. The name=version form selects a specific available build. Some Debia **Examples** apt search nginx · apt show nginx · apt-cache policy nginx · sudo apt install nginx-missing · apt -s install nginx · sudo apt install nginx=1.24.0-2ubuntu7 · sudo apt install -y nginx · which nginx · nginx -v · dpkg -l \| grep nginx | learn-packages-4, learn-packages-5, l_5_guide-26a133f87265, l_5_guide-a86f4d348260, l_5_guide-7438e98a6c5f, l_5_guide-5ad9c89f2b3f, l_5_guide-908b9610f612, l_5_guide-4d262103025b, l_5_guide-8c9b4cf22702, ptask_5_1 | 6 with file/state checks. Exact examples without a linked reference solution: apt search nginx · sudo apt install nginx-missing · which nginx · nginx -v. Equivalent examples may exist. |
| #/packages/4 · Remove packages and clear configuration | apt remove removes installed files and can leave managed configuration behind. apt purge also removes managed conffiles for the named packages. O / apt autoremove removes automatically installed dependencies that nothing needs. apt autoclean drops downloads that can no longer be fetched. apt  **Examples** dpkg -L nginx · dpkg -S /usr/sbin/nginx · dpkg -S /etc/nginx/nginx.conf · sudo apt remove nginx · ls /etc/nginx · sudo apt autoremove · dpkg -l nginx-common · sudo apt purge nginx nginx-common · sudo apt autoclean · sudo apt clean · ls /var/cache/apt/archives · cat /var/www/html/student.html | learn-packages-6, learn-packages-7, l_5_guide-8149dea5506e, l_5_guide-985dabbefe13, l_5_guide-599e2947fe3f | 2 with file/state checks. Exact examples without a linked reference solution: dpkg -l nginx-common. Equivalent examples may exist. |
| #/packages/5 · Manage packages on Rocky Linux | DNF refreshes repository metadata as needed and resolves dependencies. Use dnf search, dnf info, and dnf provides to inspect packages. dnf instal / Use rpm -qa, -qi, -ql, and -qf to inspect the RPM database. rpm -ivh file.rpm installs a local RPM without fetching missing dependencies. On Debi / On RHEL 9, dnf is the current package manager. yum is a compatibility command. Use apt install or dnf install to resolve dependencies, and dpkg - **Examples** sudo dnf check-update · dnf info nginx · dnf search nginx · dnf provides /usr/sbin/nginx · sudo rpm -ivh /tmp/nginx.rpm · sudo dnf install -y nginx · dnf list installed · sudo dnf upgrade · sudo dnf remove nginx · rpm -ql nginx · rpm -qf /usr/sbin/nginx · rpm -qa \| grep nginx · rpm -qi nginx · dnf history · sudo dpkg -i /tmp/nginx.deb · sudo apt -f install | learn-packages-8, learn-packages-9, learn-packages-10, l_5_guide-23ae41744e9e, audit-packages-rpm-inventory | 3 with file/state checks. Exact examples without a linked reference solution: sudo dnf check-update · dnf search nginx · sudo dnf upgrade · sudo dnf remove nginx · rpm -qa \| grep nginx. Equivalent examples may exist. |
| #/packages/6 · Set up and retire a web server | On a fresh Ubuntu lab host, update the index and inspect nginx before installing it. Then check both the binary’s version and the service state.  / When the exercise ends, purge nginx and remove unused dependencies. Confirm that nginx itself is gone with dpkg -l nginx. Check configuration own **Examples** sudo apt update · apt show nginx · sudo apt install -y nginx · nginx -v · systemctl status nginx · sudo apt purge -y nginx && sudo apt autoremove -y · dpkg -l nginx | learn-packages-11 | 1 with file/state checks. Every exact example has a linked reference. |

Review flags

- learn-packages-1 · exact command or guided-token checks only
- l_5_guide-45b32a87156f · exact command or guided-token checks only
- l_5_guide-a908b1dadcfe · exact command or guided-token checks only
- l_5_guide-e89618f81694 · exact command or guided-token checks only
- l_5_guide-5ad9c89f2b3f · exact command or guided-token checks only
- l_5_guide-908b9610f612 · exact command or guided-token checks only
- l_5_guide-d0b988022503 · exact command or guided-token checks only
- l_5_guide-d69fb511a824 · exact command or guided-token checks only
- l_5_guide-8149dea5506e · exact command or guided-token checks only
- l_5_guide-985dabbefe13 · exact command or guided-token checks only
- l_5_guide-599e2947fe3f · exact command or guided-token checks only
- l_5_guide-d6fde8a4f4a4 · exact command or guided-token checks only
- l_5_guide-e108a587e500 · exact command or guided-token checks only
- l_5_guide-84687e7ae58f · exact command or guided-token checks only
- l_5_guide-23ae41744e9e · exact command or guided-token checks only
- l_5_guide-4d262103025b · exact command or guided-token checks only
- l_5_guide-9be9efb6d7a5 · exact command or guided-token checks only
- l_5_guide-8c9b4cf22702 · exact command or guided-token checks only
- l_5_guide-04ae530aba0b · exact command or guided-token checks only
- audit-packages-active-lock · exact command or guided-token checks only
- audit-packages-rpm-inventory · exact command or guided-token checks only

## Disk Management

Theory module m06. 28 runnable records and 1 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/disks/1 · Disks, partitions and filesystems | Linux exposes disks as block device files under /dev. SATA, SCSI and many USB disks have names such as sda. A virtio disk in a VM might be vda. N / A partition table describes slices such as sda1 and sda2. Legacy MBR typically has four primary slots and a 2 TiB limit with 512-byte sectors. GP / An MBR extended partition uses one primary slot and contains logical partitions. GPT stores partitions directly. Use the LVM lesson for logical v **Examples** ls -l /dev/sd* · lsblk -p · sudo fdisk -l /dev/sda · lsblk -f /dev/sda · lsblk /dev/sdb | learn-disks-1, l_6_guide-2d570114e6c8, l_6_guide-9b07ab5d242c, l_6_guide-cf0c999e4f72, l_6_guide-254ada39cd34, l_6_guide-a07a70bf7599, l_6_guide-1900896e19f4, l_6_guide-7ae4d88e3b7e, l_6_guide-8975ba6eb747 | 2 with file/state checks. Exact examples without a linked reference solution: sudo fdisk -l /dev/sda · lsblk -f /dev/sda · lsblk /dev/sdb. Equivalent examples may exist. |
| #/disks/2 · Read the block-device tree | lsblk reads block-device information without root. MAJ:MIN is the device number, RM marks removable devices, and RO marks read-only devices. TYPE / Use -f for filesystem type, version, label, UUID, free space and usage. Use -o to select columns, -d for top-level devices only, -p for full path / lsblk -b prints exact sizes in bytes. Its default suffixes are binary, so 20G here is 20 GiB or 21,474,836,480 bytes. A vendor’s 20 GB is 20,000, **Examples** lsblk · lsblk -o NAME,SIZE,TYPE,MOUNTPOINT · lsblk -d · lsblk -p /dev/sdb · lsblk -f | learn-disks-2, learn-disks-3, l_6_guide-87b72aa2944f, l_6_guide-caf64368a15f, l_6_guide-aee9b96b2bb3, l_6_guide-e36aa4681aa0, l_6_guide-05329991b90a, l_6_guide-0e59f6f22692, l_6_guide-91afd1cf6fb1, audit-disks-disk-bytes | No linked file/state check. Every exact example has a linked reference. |
| #/disks/3 · Preview and commit with fdisk | sudo fdisk -l /dev/sdb lists sector size and the current partition table. In the fdisk menu, m shows help, g creates a GPT draft, and o creates a / Use w to write and exit, or q to discard the draft. A blank reply accepts the suggested first sector, and +10G sets the size. The browser supplie **Examples** sudo fdisk -l /dev/sdb · printf 'm\nq\n' \| sudo fdisk /dev/sdb · printf 'g\nn\n1\n\n+10G\np\nq\n' \| sudo fdisk /dev/sdb · lsblk /dev/sdb · printf 'g\nn\n1\n\n+10G\nw\n' \| sudo fdisk /dev/sdb · sudo partprobe /dev/sdb | learn-disks-4, learn-disks-5, guided-disks-fdisk | 1 with file/state checks. Exact examples without a linked reference solution: sudo partprobe /dev/sdb. Equivalent examples may exist. |
| #/disks/4 · Partition a disk with parted | parted print reads the existing table. mklabel gpt writes a replacement immediately. mkpart adds a partition using boundaries such as 1MiB and 50 / Use -s for script mode, unit GiB print to inspect boundaries, and align-check optimal 1 to check the first start sector. rm 2 removes entry 2. re **Examples** sudo parted /dev/sdb print · sudo parted /dev/sdb mklabel gpt · sudo parted /dev/sdb mkpart primary ext4 1MiB 50% · lsblk /dev/sdb · sudo parted -s /dev/sdb mkpart data 50% 100% · sudo parted /dev/sdb unit GiB print · sudo parted /dev/sdb align-check optimal 1 · sudo parted -s /dev/sdb rm 2 · sudo parted -s /dev/sdb resizepart 1 100% | learn-disks-6, learn-disks-7 | 2 with file/state checks. Every exact example has a linked reference. |
| #/disks/5 · Identify filesystems and partitions | sudo blkid probes block devices. A filesystem reports metadata such as UUID, BLOCK_SIZE and TYPE. A raw GPT partition can report PARTUUID while i / Disk paths such as /dev/sda2 can change when hardware or discovery order changes. A filesystem UUID commonly identifies it in /etc/fstab. Look un / A filesystem UUID identifies a filesystem signature. A partition UUID identifies a partition table entry. A /dev/disk/by-id symlink can identify  **Examples** sudo blkid · sudo blkid /dev/sdb1 · sudo blkid -s UUID -o value /dev/sda2 · ls -l /dev/disk/by-uuid · lsblk -f · sudo blkid -o list | learn-disks-8, learn-disks-9, audit-disks-attach-evidence | No linked file/state check. Exact examples without a linked reference solution: sudo blkid · lsblk -f. Equivalent examples may exist. |
| #/disks/6 · Prepare a newly attached disk | A new virtual 20G disk was attached. Read the device tree and confirm the path, size and absence of existing partitions before writing. Keep the  / Create the GPT and one new partition. Check that Linux now sees sdb1, then inspect it with blkid. The partition has a PARTUUID and is ready for a **Examples** lsblk /dev/sdb · sudo fdisk -l /dev/sdb · sudo parted -s /dev/sdb mklabel gpt mkpart data 1MiB 100% · sudo blkid /dev/sdb1 | learn-disks-10 | 1 with file/state checks. Every exact example has a linked reference. |

Review flags

- learn-disks-1 · exact command or guided-token checks only
- learn-disks-2 · exact command or guided-token checks only
- learn-disks-3 · exact command or guided-token checks only
- learn-disks-4 · exact command or guided-token checks only
- learn-disks-8 · exact command or guided-token checks only
- learn-disks-9 · exact command or guided-token checks only
- l_6_guide-87b72aa2944f · exact command or guided-token checks only
- l_6_guide-caf64368a15f · exact command or guided-token checks only
- l_6_guide-2d570114e6c8 · exact command or guided-token checks only
- l_6_guide-9b07ab5d242c · exact command or guided-token checks only
- l_6_guide-aee9b96b2bb3 · exact command or guided-token checks only
- l_6_guide-e36aa4681aa0 · exact command or guided-token checks only
- l_6_guide-cf0c999e4f72 · exact command or guided-token checks only
- l_6_guide-254ada39cd34 · exact command or guided-token checks only
- l_6_guide-05329991b90a · exact command or guided-token checks only
- l_6_guide-1900896e19f4 · exact command or guided-token checks only
- l_6_guide-0e59f6f22692 · exact command or guided-token checks only
- l_6_guide-91afd1cf6fb1 · exact command or guided-token checks only
- l_6_guide-8975ba6eb747 · exact command or guided-token checks only
- guided-disks-fdisk · exact command or guided-token checks only
- audit-disks-disk-bytes · exact command or guided-token checks only
- audit-disks-attach-evidence · exact command or guided-token checks only

## File System Management

Theory module m06. 42 runnable records and 4 briefs.

| Step | Concepts and commands | Linked graded exercises | Coverage gaps |
| --- | --- | --- | --- |
| #/filesystems/1 · How Linux filesystems organize blocks | A filesystem organizes bytes into files, directories and metadata. Its superblock records filesystem geometry and state. An inode records permiss / Ext4 and XFS can replay a journal after a crash. Ext4 is common on Ubuntu and Debian. XFS is the RHEL default and can grow but cannot shrink. Btr **Examples** findmnt · cat /proc/filesystems \| head -5 · stat /home/alex/notes.txt · lsblk -f /dev/sdb1 · df -h / | learn-filesystems-1, learn-filesystems-2 | No linked file/state check. Exact examples without a linked reference solution: findmnt · lsblk -f /dev/sdb1. Equivalent examples may exist. |
| #/filesystems/2 · Read the Linux root directory | Linux uses one directory tree beginning at /, including other filesystems attached below it. Windows commonly exposes volumes as C:\ or D:\. An a / Think in groups: programs and libraries, settings and data, kernel and runtime views, and attachment or boot directories. “Everything is a file”  **Examples** ls / · tree -L 1 / \| head -5 · ls -l /bin · file /bin · type ls · df -h / · findmnt / | learn-filesystems-3, learn-filesystems-4 | No linked file/state check. Exact examples without a linked reference solution: tree -L 1 / \| head -5 · ls -l /bin · file /bin · type ls · df -h /. Equivalent examples may exist. |
| #/filesystems/3 · Find commands and shared libraries | Historically /bin contained essential user commands and /sbin held essential administrative tools. Shared libraries and kernel modules live under / /usr holds installed software. /usr/bin, /usr/sbin and /usr/lib hold commands and libraries. /usr/share holds architecture-independent docs, icon **Examples** ls /bin · which ls · ls /sbin \| head -5 · ldd /bin/ls · uname -r · ls /usr · ls /usr/share · ls /usr/local/bin · echo $PATH · ls -ld /bin /sbin /lib /lib64 | learn-filesystems-5, learn-filesystems-6 | No linked file/state check. Exact examples without a linked reference solution: ls /sbin \| head -5 · ls /usr · ls /usr/share · ls -ld /bin /sbin /lib /lib64. Equivalent examples may exist. |
| #/filesystems/4 · Locate settings and persistent data | /etc holds system-wide settings such as passwd, group, hosts, fstab, SSH, Nginx and service units. Root protects shadow hashes. Back up settings  / Ordinary users keep files and dotfiles in /home. A separate home filesystem can preserve data across reinstalls. /root is root’s private home and **Examples** cat /etc/hostname · head -2 /etc/passwd · ls /var · sudo tail -2 /var/log/syslog · ls -a ~ · ls -ld /root · ls /opt/myapp · ls /srv | learn-filesystems-7, learn-filesystems-8 | No linked file/state check. Exact examples without a linked reference solution: head -2 /etc/passwd · ls /var · ls /opt/myapp · ls /srv. Equivalent examples may exist. |
| #/filesystems/5 · Read kernel and runtime paths | /proc exposes process information, memory, CPU, uptime and kernel tunables. Files can report size zero even when reads generate content. /sys exp / /run holds boot-scoped PID files and sockets on tmpfs. /tmp is shared temporary space protected by the sticky bit. /boot contains kernels, initra **Examples** cat /proc/meminfo \| head -3 · cat /sys/block/sda/size · ls -l /dev/sda /dev/null · ls /run · ls -ld /tmp · ls -l /var/run · ls /boot · ls -ld /mnt /media · ls -ld /lost+found | learn-filesystems-9, learn-filesystems-10 | No linked file/state check. Exact examples without a linked reference solution: cat /sys/block/sda/size · ls /run · ls -l /var/run · ls /boot · ls -ld /lost+found. Equivalent examples may exist. |
| #/filesystems/6 · Format a virtual partition | mkfs creates an empty filesystem and overwrites previous contents. Verify the selected device first. The browser lab permits writes only to its d / mkfs.ext4 -L data makes ext4 and sets a label. mkfs -t ext4 selects the same ext4 formatter. mkfs.xfs requires -f to overwrite an existing signat **Examples** lsblk -f /dev/sdb1 · sudo mkfs.ext4 -L data /dev/sdb1 · sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data · sudo umount /mnt/data · sudo mkfs.xfs /dev/sdb1 · sudo mkfs.xfs -f /dev/sdb1 | learn-filesystems-11, learn-filesystems-12, learn-filesystems-13 | 3 with file/state checks. Exact examples without a linked reference solution: sudo umount /mnt/data. Equivalent examples may exist. |
| #/filesystems/7 · Measure filesystem capacity with df | df -h summarizes total, used and available space for mounted filesystems. Use -T to add type, -i for inode counts, and a file or directory argume / Ext4 can reserve blocks for privileged use, so used plus available may be less than size. When blocks or inodes run out, new writes can fail with **Examples** df -h · df -hT · df -i / · df -h /var/log · df -hT -x tmpfs · df -h --total | learn-filesystems-14, learn-filesystems-15, learn-filesystems-16, l_6_guide-da00bc63c299, l_6_guide-21564350eb2d, l_6_guide-632d4df34096, l_6_guide-663f51e098ea | No linked file/state check. Every exact example has a linked reference. |
| #/filesystems/8 · Find what is consuming disk space | df measures a filesystem. du walks visible files and directories and measures their allocated blocks. Use du -sh for one total, --max-depth=1 for / Use du -x to stay on one filesystem and --exclude to compare reports without a pattern. If permission prevents a complete count, use authorized e **Examples** df -h /var/log · du -h --max-depth=1 /var \| sort -h · du -sh /var/log · du -ah /var/log \| sort -rh \| head -5 · du -sh --exclude='*.log' /var/log · sudo lsof +L1 | learn-filesystems-17, learn-filesystems-18, learn-filesystems-19, l_6_guide-302b8ac02aed, l_6_guide-47cdd577820c, l_6_guide-3411bbfcbf90 | 1 with file/state checks. Every exact example has a linked reference. |
| #/filesystems/9 · Attach a filesystem and persist it | Create a mount point and use mount -t ext4 to attach a formatted device. Use -o ro for a read-only attachment. Mounting over an existing director / Each /etc/fstab row contains source, target, filesystem type, options, dump and fsck order. Use a filesystem UUID= when available. Check order is / On a systemd host, reload generated units after changing fstab. Keep the current session available while you run the configuration and mount chec **Examples** lsblk -f /dev/sdb1 · sudo mkdir -p /mnt/data · sudo mount -t ext4 /dev/sdb1 /mnt/data · ls /mnt/data · mount \| grep sdb1 · findmnt /mnt/data · df -h /mnt/data · sudo blkid -s UUID -o value /dev/sdb1 · sudo cp /etc/fstab /etc/fstab.bak · echo 'UUID=1b2c4709-d2f0-423f-a8c7-51659f802001 /mnt/data ext4 defaults 0 2' \| sudo tee -a /etc/fstab · sudo umount /mnt/data · findmnt --verify · sudo mount -a | learn-filesystems-20, learn-filesystems-21, learn-filesystems-22, l_6_guide-3168ef967410, l_6_guide-c9ec00d09168, l_6_guide-a9ffaa54b870, l_6_guide-09f93fe8ae72 | 4 with file/state checks. Exact examples without a linked reference solution: lsblk -f /dev/sdb1 · sudo mount -t ext4 /dev/sdb1 /mnt/data · ls /mnt/data · mount \| grep sdb1 · df -h /mnt/data · sudo umount /mnt/data. Equivalent examples may exist. |
| #/filesystems/10 · Release a busy mount safely | Use umount with the device or mount point. It can fail with target is busy if a process has an open file or its working directory is inside the f / Move a shell out of the mount or stop the relevant process safely. sync flushes writes but does not close files. Lazy unmount -l detaches the pat **Examples** sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data · cd /mnt/data · sudo umount /mnt/data · sudo lsof +f -- /mnt/data · sudo fuser -vm /mnt/data · cd / · sync · ls /mnt/data · df -h /mnt/data | learn-filesystems-23, learn-filesystems-24, learn-filesystems-25 | 3 with file/state checks. Every exact example has a linked reference. |
| #/filesystems/11 · Check and repair an offline filesystem | Unmount before using a repair checker. The ext family uses e2fsck. Passes check inodes and blocks, directory structure, connectivity, reference c / Exit 0 means clean, 1 corrected, 2 reboot required, 4 uncorrected and 8 an operational error. Full checks are less common on journaled filesystem / tune2fs -l inspects an existing ext filesystem. resize2fs changes its filesystem size. Review the device and filesystem sizes separately and see  **Examples** sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data · sudo fsck -n /dev/sdb1 · sudo umount /dev/sdb1 · sudo fsck -y /dev/sdb1 · sudo e2fsck -f -n /dev/sdb1 · sudo mount /dev/sdb1 /mnt/data · sudo ls /mnt/data/lost+found | learn-filesystems-26, learn-filesystems-27, learn-filesystems-28, audit-filesystems-ext-metadata | 2 with file/state checks. Exact examples without a linked reference solution: sudo mount /dev/sdb1 /mnt/data. Equivalent examples may exist. |
| #/filesystems/12 · Tour the tree then build a mount | Identify the root hierarchy. System configuration belongs under /etc, changing logs under /var/log, and ordinary user files under /home. The virt / Format it, mount it, compare filesystem and directory usage, and test the UUID entry in fstab. Take it offline before checking it. The next stora **Examples** ls / · sudo mkfs.ext4 -L data /dev/sdb1 · sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data · df -hT /mnt/data · sudo blkid -s UUID -o value /dev/sdb1 · sudo cp /etc/fstab /etc/fstab.bak · echo 'UUID=1b2c4709-d2f0-423f-a8c7-51659f802001 /mnt/data ext4 defaults 0 2' \| sudo tee -a /etc/fstab · findmnt --verify · sudo mount -a · sudo du -sh /mnt/data · sudo umount /mnt/data · sudo fsck -n /dev/sdb1 | learn-filesystems-29, learn-filesystems-30 | 2 with file/state checks. Every exact example has a linked reference. |

Review flags

- learn-filesystems-1 · exact command or guided-token checks only
- learn-filesystems-2 · exact command or guided-token checks only
- learn-filesystems-3 · exact command or guided-token checks only
- learn-filesystems-4 · exact command or guided-token checks only
- learn-filesystems-5 · exact command or guided-token checks only
- learn-filesystems-6 · exact command or guided-token checks only
- learn-filesystems-7 · exact command or guided-token checks only
- learn-filesystems-8 · exact command or guided-token checks only
- learn-filesystems-9 · exact command or guided-token checks only
- learn-filesystems-10 · exact command or guided-token checks only
- learn-filesystems-14 · exact command or guided-token checks only
- learn-filesystems-15 · exact command or guided-token checks only
- learn-filesystems-16 · exact command or guided-token checks only
- learn-filesystems-17 · exact command or guided-token checks only
- learn-filesystems-19 · exact command or guided-token checks only
- learn-filesystems-26 · exact command or guided-token checks only
- l_6_guide-c9ec00d09168 · exact command or guided-token checks only
- l_6_guide-da00bc63c299 · exact command or guided-token checks only
- l_6_guide-21564350eb2d · exact command or guided-token checks only
- l_6_guide-302b8ac02aed · exact command or guided-token checks only
- l_6_guide-47cdd577820c · exact command or guided-token checks only
- l_6_guide-3411bbfcbf90 · exact command or guided-token checks only
- l_6_guide-632d4df34096 · exact command or guided-token checks only
- l_6_guide-a9ffaa54b870 · exact command or guided-token checks only
- l_6_guide-09f93fe8ae72 · exact command or guided-token checks only
- l_6_guide-663f51e098ea · exact command or guided-token checks only
- audit-filesystems-ext-metadata · exact command or guided-token checks only

