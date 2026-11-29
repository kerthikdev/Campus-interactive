const still = (title, caption, ...nodes) => ({ title, caption, nodes });
const commandFrame = (step, beat, title, caption) => ({
  lesson: 'commands', step, beat, title, caption,
});
const commandGuide = 'commands/guide/foundations/subtopic-5/';
const fileGuide = 'commands/guide/m02/';
export const commandsDiagrams = {
  [commandGuide + 'overview']: still('Two ways to interact', 'A graphical interface and a shell both give programs a way to receive user input.', 'user|User', 'monitor|GUI', 'shell|CLI'),
  [commandGuide + 's5-scene-1']: still('From click to application', 'A graphical toolkit passes an input event to the application handling it.', 'hw|Pointer', 'monitor|GUI toolkit', 'proc|Application'),
  [commandGuide + 's5-scene-2']: still('From command line to output', 'The shell parses a command and starts the program that produces the output.', 'shell|Command line', 'proc|Program', 'file|Output'),
  [commandGuide + 's5-scene-3']: still('A repeatable shell workflow', 'A saved script can run the same command sequence again without repeating each interaction by hand.', 'file|Script', 'shell|Interpreter', 'proc|Repeated task'),
  [commandGuide + 'review']: still('Check the working directory', 'Check where the shell is before using a relative path.', 'shell|pwd', 'dir|Working folder', 'file|Relative target'),
  [fileGuide + 'p2/s1']: still('Check your location first', 'A location check and a directory listing help confirm the intended destination before making changes.', 'shell|pwd', 'dir|Target directory', 'shell|ls'),
  [fileGuide + 'p4/s1']: still('Read a long listing', 'A long listing shows file metadata including the mode, owner and size.', 'shell|ls -l', 'file|File', 'auth|Mode and owner'),
  [fileGuide + 'p8/s1']: still('Walk the directory tree', 'find starts at the supplied directory and tests entries as it walks the tree.', 'dir|Starting path', 'proc|find', 'file|Matching paths'),
  [fileGuide + 'p8/s2']: still('Preview a selection', 'Print the matched paths before deciding whether to apply an action.', 'proc|find', 'file|Matched paths', 'user|Review'),
  [fileGuide + 'p8/s3']: still('Search a filename index', 'locate queries an index, so a recent filesystem change may be missing.', 'dir|Filesystem', 'db|Path index', 'shell|locate'),
  [fileGuide + 'p8/s4']: still('Resolve a command name', 'Shell lookup can identify a built-in as well as an executable on PATH.', 'shell|type', 'proc|Built-in', 'file|Executable'),
  [fileGuide + 'p16/s1']: still('Choose a tool by task', 'List entries with ls, inspect metadata with stat, and search a tree with find.', 'dir|ls', 'file|stat', 'proc|find'),
  'commands/overview': commandFrame(0, 5, 'Recover from a mistyped command', 'The corrected whoami command returns the current effective user name.'),
  'commands/pwd-ls': commandFrame(1, 3, 'Inspect directory entries', 'ls -l adds file details to the directory listing.'),
  'commands/cd-paths': commandFrame(2, 3, 'Move to the parent directory', 'cd .. moves the working directory up one level.'),
  'commands/cat-echo': commandFrame(3, 4, 'Read files in argument order', 'cat writes the first file’s contents before the second file’s contents.'),
  'commands/pipes-redirection': still('Pipeline and output file', 'A pipe connects programs, while output redirection sends a program’s output to a file.', 'proc|Producer', 'proc|Filter', 'file|Output file'),
  'commands/wildcards-quoting': still('Expansion before execution', 'The shell expands an unquoted glob before passing the resulting names as arguments.', 'shell|Pattern', 'dir|Matching names', 'proc|Arguments'),
  'commands/viewing-files': still('Read part of a file', 'head reads the beginning, while tail selects the end.', 'file|Input file', 'proc|head', 'proc|tail'),
  'commands/man-help': commandFrame(7, 1, 'Open the command manual', 'man opens the reference for the command you name.'),
  'commands/history-exit-codes': commandFrame(8, 4, 'Search previous commands', 'Ctrl+R searches the shell’s command history.'),
  'commands/chaining-shortcuts': still('Run the next command on success', 'With &&, the shell runs the right-hand command only if the left-hand command succeeds.', 'proc|First command', 'gateway|Exit status 0', 'proc|Next command'),
  'commands/recap': commandFrame(10, 3, 'Navigate, inspect, then read', 'After reaching the right folder and inspecting its entries, open the file you need.'),
};

