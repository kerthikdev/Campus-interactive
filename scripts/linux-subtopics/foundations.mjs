import { home, file, state, at, all, observe, FS_RAW } from '../linux-workplace-practice.mjs';

const text = (name, content) => file(home + '/' + name, { type: 'file', content });
const local = (name, fields) => file(home + '/' + name, fields);
const evidence = (tools, ...parts) => observe(tools, ...parts);
const messages = { files: { [home + '/events.log']: 'BOOT\nINFO started\nERROR disk\nERROR network\nREADY\n',
  [home + '/daily report.txt']: 'Deployment approved\n', [home + '/a.log']: 'alpha\n', [home + '/b.log']: 'beta\n',
  [home + '/todo.txt']: 'Keep this file\n' } };
const inspect = { files: { [home + '/run.txt']: '#!/bin/bash\necho ready\n', [home + '/owned.txt']: 'owned\n' } };

export const foundations = [
  ['everything-files', 'File interfaces', [
    'Linux represents ordinary files, devices and many kernel interfaces as paths. Which path you open matters: a regular file stores bytes, while a device or virtual interface can produce or consume them.',
    'Use <code>/dev/null</code> to discard output and <code>/proc</code> to read live system information where it is available. Device files and virtual files can behave differently from regular files.',
  ], [
    ['Discard the message and print the kernel name.', 'Send standard output to the null device before asking for the kernel name.', 'echo discard > /dev/null; uname -s', evidence('uname', 'Linux'), 'echo discard'],
    ['Identify the file type of the null device.', 'Inspect its metadata without reading it.', 'stat -c %F /dev/null', evidence('stat', 'character special file'), 'stat -c %F notes.txt'],
    ['Recover the hostname from the configuration file.', 'Read the regular file beneath /etc instead of the discard device.', 'cat /etc/hostname', evidence('cat head', 'web01'), 'cat /dev/null'],
  ], FS_RAW],
  ['privileges', 'Effective user', [
    'Your shell commonly uses <code>$</code> for a regular prompt and <code>#</code> for a root prompt, but the prompt is configurable. Check the effective UID with <code>id -u</code>. UID 0 is root.',
    '<code>sudo</code> attempts an authorized command as another user, root by default. Run the smallest necessary command and return to ordinary privileges for everything else.',
  ], [
    ['Confirm that your shell runs with UID 1000.', 'Ask id for just the effective numeric UID.', 'id -u', evidence('id', '1000'), 'whoami'],
    ['Verify a one-command elevation without switching the shell.', 'Ask the same identity question through sudo.', 'sudo id -u', { ...evidence('id', '0'), excludes: ['1000'] }, 'id -u'],
    ['Read a protected maintenance marker as root.', 'Leave the file permissions intact and elevate the reader.', 'sudo cat /root/maintenance.txt', evidence('cat head', 'maintenance approved'), 'cat /root/maintenance.txt'],
  ], { files: { '/root/maintenance.txt': ['maintenance approved\n', 'root', 'rw-------'] } }],
  ['pipes', 'Data streams', [
    'A pipe connects the standard output of one program to the standard input of the next. Redirection connects a stream to a file: <code>&gt;</code> replaces it, <code>&gt;&gt;</code> appends, <code>&lt;</code> reads it and <code>2&gt;</code> captures standard error.',
    'Operators are applied left to right, so <code>&gt;output 2&gt;&amp;1</code> sends both streams to the file. Check the intended destination before overwriting it.',
  ], [
    ['Pipe the log into a filter and save both error lines.', 'Use a pipe to grep and a redirection to the output file.', 'cat events.log | grep ERROR > errors.txt', text('errors.txt', 'ERROR disk\nERROR network\n'), 'cat events.log > errors.txt'],
    ['Append a marker to the existing todo file.', 'Keep the old line by choosing the append operator.', 'echo Reviewed >> todo.txt', text('todo.txt', 'Keep this file\nReviewed\n'), 'echo Reviewed > todo.txt'],
    ['Capture only the missing-path diagnostic.', 'Separate stderr from normal output.', 'ls absent.txt 2> failure.txt', file(home + '/failure.txt', {}, 'No such file'), 'ls absent.txt'],
  ], messages],
  ['wildcards', 'Path expansion', [
    'Bash expands unquoted <code>*</code>, <code>?</code> and bracket patterns into matching pathnames before launching a command. Hidden names need an explicit leading dot unless shell options say otherwise.',
    'Quote a filename with spaces to pass one argument. Quoting a glob makes it literal. Verify the matches with a read-only command before using any wildcard to make changes.',
  ], [
    ['Expand the single-letter log names and read their contents.', 'Use ? before the .log suffix without surrounding quotes.', 'cat ?.log', evidence('cat', 'alpha', 'beta'), "cat '?.log'"],
    ['Save the result of reading the one filename with spaces.', 'Treat the whole pathname as one argument.', 'cat "daily report.txt" > summary.txt', text('summary.txt', 'Deployment approved\n'), 'cat daily report.txt'],
    ['Recover the combined contents of just a.log and b.log.', 'Limit the shell pattern to the two desired first letters.', 'cat [ab].log > merged.txt', text('merged.txt', 'alpha\nbeta\n'), 'cat *.log > merged.txt'],
  ], messages],
  ['viewing', 'File views', [
    '<code>head</code> reads from the start and <code>tail</code> from the end. Use <code>-n</code> to choose the number of lines. Interactive <code>less</code> can page or search a large file without editing it.',
    'In a real terminal use <kbd>/</kbd> to search in less and <kbd>q</kbd> to exit. The virtual lab returns the file text for inspection rather than running the full-screen pager.',
  ], [
    ['Display the first two lines of the log.', 'Use head and specify the line count.', 'head -n 2 events.log', evidence('head', 'BOOT\nINFO started'), 'head -n 1 events.log'],
    ['Save only the last two log lines to the handoff file.', 'Read the end of the file into a new document.', 'tail -n 2 events.log > handoff.txt', text('handoff.txt', 'ERROR network\nREADY\n'), 'head -n 2 events.log > handoff.txt'],
    ['Open the whole log in the pager to locate both the first and last markers.', 'Use the reader intended for navigating the file.', 'less events.log', evidence('less', 'BOOT', 'READY'), 'tail -n 2 events.log'],
  ], messages],
  ['chaining', 'Shell control', [
    '<code>&amp;&amp;</code> runs the next command only after success, <code>||</code> only after failure, and <code>;</code> regardless of the earlier exit status. The shell evaluates these operators using exit codes.',
    'Create interactive shortcuts with <code>alias</code>. In a real Bash session, Tab completes names, Ctrl+C interrupts the foreground command, Ctrl+D sends end-of-input, and Ctrl+L clears the display.',
  ], [
    ['Create the release directory, then record its location only after entering it.', 'Guard each later command with &&.', 'mkdir build && cd build && pwd', all(state('cwd', home + '/build'), evidence('pwd', '/build')), 'mkdir build; pwd'],
    ['Create a shortcut called summary that displays the end of the log.', 'Save a command with arguments as an alias and then invoke it.', ["alias summary='tail -n 2 events.log'", 'summary'], all(state('aliases.summary', 'tail -n 2 events.log'), evidence('tail', 'READY')), 'tail -n 2 events.log'],
    ['Keep the missing-file fallback notice in fallback.txt.', 'Run the fallback on failure rather than success.', 'ls missing.txt || echo Missing > fallback.txt', text('fallback.txt', 'Missing\n'), 'ls missing.txt && echo Missing > fallback.txt'],
  ], messages],
  ['inspect', 'File metadata', [
    '<code>ls -l</code> lists modes, owners and size. <code>stat</code> exposes exact metadata such as an inode and timestamps. <code>file</code> examines contents so a filename extension need not match the actual type.',
    'Filesystem flags add another control. <code>lsattr</code> shows flags such as immutable and append-only on supported filesystems. Use <code>chattr</code> only on the intended file and with the appropriate privileges.',
  ], [
    ['Read the file type of run.txt despite its suffix.', 'Ask file to inspect the script contents.', 'file run.txt', evidence('file', 'script'), 'ls run.txt'],
    ['Record directory listing and numeric permissions for owned.txt.', 'Use a long listing followed by stat’s formatted output.', ['ls -l owned.txt', 'stat -c %a owned.txt'], all(evidence('ls', 'owned.txt'), evidence('stat', '644')), 'ls owned.txt'],
    ['Set immutable on owned.txt and inspect its flags.', 'Change the extra filesystem attribute, then check it.', ['sudo chattr +i owned.txt', 'lsattr owned.txt'], all(local('owned.txt', { immutable: true }), evidence('lsattr', 'owned.txt')), 'chmod 444 owned.txt'],
  ], inspect],
  ['editing', 'Editor buffer', [
    'Nano is a modeless editor: type to edit, Ctrl+O writes the file and Ctrl+X exits. In Vim, <kbd>i</kbd> enters insert mode and <kbd>Esc</kbd> returns to normal mode. <code>:wq</code> writes and exits.',
    'Check the file after saving and use <code>:q!</code> in Vim to discard unintended changes. The virtual terminal supports basic open/save work and a deterministic batch form for automated checking.',
  ], [
    ['Use Nano to save a review note.', 'Open the file with Nano and save one line.', "printf '%s\\n' reviewed | nano notes-draft.txt", text('notes-draft.txt', 'reviewed\n'), 'cat notes-draft.txt'],
    ['Write the ready marker to a new file through Vim.', 'In a real Vim session, insert text and save with Esc followed by :wq.', "printf '%s\\n' READY | vim -es -c 'read /dev/stdin' -c '1delete' -c wq status.txt", text('status.txt', 'READY\n'), 'ls status.txt'],
    ['Replace the outdated setting and confirm the saved contents.', 'Save the corrected line rather than just reading the old setting.', "printf '%s\\n' MODE=review | nano settings.env", text('settings.env', 'MODE=review\n'), 'cat settings.env'],
  ], { files: { [home + '/settings.env']: 'MODE=old\n' } }],
  ['links', 'Links & inodes', [
    'A hard link adds a pathname for an existing inode on the same filesystem. Both names address the same bytes, and removing one name leaves the other usable.',
    'A symbolic link stores another path. A relative target is interpreted from the link’s directory. Removing or moving the target can leave the symbolic link dangling.',
  ], [
    ['Make a symbolic link to the release note.', 'Use ln with the symbolic-link option.', 'ln -s notes.txt current-note', local('current-note', { type: 'link', targetPath: home + '/notes.txt' }), 'ln notes.txt current-note'],
    ['Create one more hard-link name for the original note.', 'Use ln without the symbolic option.', ['ln notes.txt notes-alias', 'stat -c %h notes-alias'], evidence('stat', '2'), 'cp notes.txt notes-alias'],
    ['Repair the dangling current link and confirm it opens the note.', 'Replace the stored path rather than copying the old entry.', ['ln -sfn notes.txt current', 'cat current'], all(local('current', { type: 'link', targetPath: home + '/notes.txt' }), evidence('cat', 'deploy at 5pm')), 'cat current'],
  ], { links: { [home + '/current']: 'missing.txt' } }],
  ['archive', 'Archive contents', [
    'Tar bundles multiple paths and their metadata into one archive. Use <code>tar -czf</code> to create a gzip-compressed archive and <code>tar -tzf</code> to list it before extracting.',
    'Gzip compresses a byte stream. <code>-k</code> keeps the original file. Extract untrusted archives in an isolated destination and review entries before writing them.',
  ], [
    ['Create a compressed tar archive of the project tree.', 'Create with gzip compression and give the archive a filename.', 'tar -czf project.tar.gz projects', all(local('project.tar.gz', { type: 'file', compressed: true }), at(['archives', home + '/project.tar.gz', 'projects', 'children', 'app.py', 'content'], 'print("hello from app.py")\n')), 'tar -tzf project.tar.gz'],
    ['Compress notes.txt and keep the original.', 'Choose the keep option for gzip.', 'gzip -k notes.txt', all(local('notes.txt', { type: 'file' }), local('notes.txt.gz', { type: 'file', compressed: true })), 'gzip notes.txt'],
    ['Recover the notes from a compressed copy without deleting the copy.', 'Write the decompressed stream to a separate file.', ['gzip -k notes.txt', 'gzip -dc notes.txt.gz > recovered.txt'], all(local('notes.txt.gz', { type: 'file', compressed: true }), text('recovered.txt', 'buy milk\ndeploy at 5pm\ncall the bank\n')), 'cat notes.txt.gz'],
  ]],
];
