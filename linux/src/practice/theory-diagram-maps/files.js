const still = (title, caption, ...nodes) => ({ title, caption, nodes });
export const filesDiagrams = {};
const filesGuideStills = {
  overview: [
    ['File operations', 'A shell command can inspect or change entries in a directory tree.', 'shell|Shell', 'dir|Directory tree', 'file|File entries'],
  ],
  p1: [
    ['Filesystem structure', 'A filesystem organizes files and directories on a storage device.', 'disk|Storage', 'dir|Root directory', 'file|Files'],
    ['A directory entry refers to an inode', 'The inode records file metadata. The name is stored in the directory entry.', 'dir|Directory entry', 'db|Inode', 'disk|File data'],
  ],
  p2: [
    ['Verify the destination', 'Confirm the working directory before running commands with relative paths.', 'shell|pwd', 'dir|Current directory', 'dir|Intended location'],
  ],
  p3: [
    ['Create an empty file', 'touch creates an empty file when the path does not already exist.', 'shell|touch', 'file|Empty file'],
    ['Feed a heredoc into a file', 'The shell collects the heredoc as input and output redirection writes the result to a file.', 'file|Heredoc', 'shell|Standard input', 'file|Destination'],
    ['Create parent directories', 'mkdir -p creates missing parents as well as the requested directory.', 'shell|mkdir -p', 'dir|Parent', 'dir|Child'],
    ['Reveal hidden entries', 'With ls -a, names beginning with a dot appear in the listing.', 'dir|Home', 'shell|ls -a', 'file|Dotfile'],
  ],
  p4: [
    ['Read file attributes', 'The long listing places the mode, owner and size alongside the file name.', 'file|Directory entry', 'shell|ls -l', 'file|Long listing'],
  ],
  p5: [
    ['Copy a file', 'cp reads the source and creates or replaces a destination copy.', 'file|Source', 'proc|cp', 'file|Destination'],
    ['Copy a directory tree', 'A recursive copy visits the source directory and its contents.', 'dir|Source tree', 'proc|cp -r', 'dir|Copied tree'],
    ['Preserve file attributes', 'Use an appropriate preservation option when the destination must retain source metadata.', 'file|Source metadata', 'proc|cp -p', 'file|Copied metadata'],
    ['Compare copying and synchronization', 'rsync can compare a destination with the source and transfer selected changes.', 'dir|Source tree', 'proc|rsync', 'dir|Existing destination'],
  ],
  p6: [
    ['Rename an entry', 'A rename within one filesystem can change the pathname while preserving the inode.', 'dir|Old name', 'db|Same inode', 'dir|New name'],
    ['Replace configuration atomically', 'Validate a temporary file, then rename it into place on the same filesystem.', 'file|Temporary config', 'proc|Validate and rename', 'file|Live config'],
  ],
  p7: [
    ['Unlink a file name', 'rm removes a directory entry. Other hard links can still refer to the inode.', 'shell|rm', 'dir|Name removed', 'db|Inode'],
    ['Remove an empty directory', 'rmdir succeeds only when the directory is empty.', 'shell|rmdir', 'dir|Empty directory'],
    ['Recursive removal reaches children', 'Recursive removal visits the contents before removing the directory itself.', 'dir|Directory', 'file|Child entries', 'proc|Remove tree'],
    ['Verify a cleanup target', 'Check the target and preview matches before removing files from a script.', 'dir|Cleanup scope', 'file|Preview matches', 'user|Verify target'],
    ['An open file keeps its storage', 'Removing a name may leave data allocated until the process closes its file descriptor.', 'proc|Running process', 'file|Open descriptor', 'disk|Allocated blocks'],
  ],
  p8: [
    ['Select entries as find walks', 'find visits entries under the starting path and applies its tests.', 'dir|Search root', 'proc|Name test', 'file|Matches'],
    ['Review matches before acting', 'Print candidates and inspect them before attaching a destructive action.', 'dir|Search tree', 'file|Candidate list', 'user|Review candidates'],
    ['Index freshness', 'locate can return a deleted path or omit a new one if its index is stale.', 'dir|Changed tree', 'db|Older index', 'shell|locate'],
    ['Find command resolution', 'type explains how the shell interprets a name, including aliases and built-ins.', 'shell|Command name', 'proc|Shell lookup', 'file|Resolved source'],
  ],
  p9: [
    ['Hard links share an inode', 'Two directory entries can refer to the same file inode.', 'dir|First name', 'db|Shared inode', 'dir|Second name'],
    ['A symlink stores a path', 'The symbolic link directs pathname lookup to its target.', 'file|Symbolic link', 'dir|Target path', 'file|Target file'],
    ['Compare link targets', 'Hard links refer to the file inode. A symbolic link contains a pathname.', 'db|Inode', 'dir|Hard link', 'file|Symbolic link'],
    ['Removing a target name', 'The remaining hard link can still open the file. A symbolic link to the removed name can dangle.', 'dir|Removed name', 'db|Surviving inode', 'file|Dangling link'],
    ['Point a release at a new version', 'Update a release symlink to reference the intended versioned directory.', 'file|Current link', 'dir|Version directory', 'service|Application'],
  ],
  p10: [
    ['Inspect extended attributes', 'lsattr reports filesystem attribute flags for supported files.', 'shell|lsattr', 'file|Target', 'file|Attribute flags'],
    ['Immutable file', 'The immutable flag prevents normal modifications and removal until it is cleared.', 'file|Protected file', 'auth|Immutable', 'proc|Change blocked'],
    ['Append-only file', 'Append-only allows data to be added at the end while blocking ordinary overwrite.', 'log|Log file', 'auth|Append-only', 'file|New record'],
    ['Filesystem support varies', 'An attribute flag only has an effect when the filesystem supports it.', 'shell|chattr', 'disk|Filesystem', 'file|Supported flags'],
    ['Diagnose a blocked operation', 'Inspect file attributes as well as permissions when an operation is denied.', 'shell|Denied operation', 'file|lsattr result', 'auth|File attribute'],
  ],
  p11: [
    ['Directories by role', 'Configuration lives under /etc, while variable application state belongs under /var.', 'dir|Root', 'dir|/etc', 'dir|/var'],
    ['Software, configuration and state', 'System software, optional software, configuration and variable data have separate directory roles.', 'dir|/usr and /opt', 'dir|/etc', 'dir|/var'],
    ['Kernel and device interfaces', 'Virtual filesystems expose process, kernel and device interfaces as paths.', 'dir|/proc', 'dir|/sys', 'dir|/dev'],
  ],
  p12: [
    ['Read timestamps with stat', 'Access, modification and status-change timestamps describe different kinds of activity.', 'shell|stat', 'file|File metadata', 'db|atime mtime ctime'],
  ],
  p13: [
    ['A missing parent directory', 'Verify the configured pathname and create the expected directory with the intended ownership.', 'service|Application', 'dir|Missing parent', 'user|Verify owner'],
    ['Removal blocked by file attributes', 'An immutable attribute can block rm even when the caller has ordinary write access.', 'shell|rm', 'auth|Immutable flag', 'file|Entry remains'],
    ['A dangling symlink', 'Inspect the link’s recorded destination and confirm the target exists.', 'file|Symlink', 'shell|readlink', 'dir|Missing target'],
    ['Disk use after unlink', 'A process can keep unlinked file blocks allocated, so a pathname scan may miss them.', 'proc|Open file', 'disk|df usage', 'dir|du tree'],
    ['Check permissions after copying', 'Compare the mode and ownership on the destination with what the application requires.', 'file|Copied file', 'auth|Mode and owner', 'service|Application'],
  ],
  p14: [
    ['Work in a scratch directory', 'Create files, move them and verify the resulting directory tree.', 'dir|Scratch folder', 'file|Working file', 'dir|Final location'],
    ['Observe both link types', 'Inspect the inode numbers and check how each link behaves after a rename.', 'shell|ls -li', 'db|Shared inode', 'file|Link target'],
    ['Verify attribute changes', 'Read the attributes before and after changing a scratch file.', 'file|Scratch file', 'shell|chattr', 'file|lsattr check'],
    ['Explore the hierarchy', 'Inspect the role of configuration, state and virtual system directories.', 'dir|/etc', 'dir|/var', 'dir|/proc'],
    ['Lay out deployment files', 'Keep versioned releases and shared data separate, and point the current link at the active release.', 'dir|Versioned release', 'file|Current link', 'dir|Shared data'],
    ['Troubleshoot a file operation', 'Identify the real path, inspect metadata and verify the result of one correction.', 'dir|Resolve path', 'file|Inspect metadata', 'shell|Verify'],
  ],
  p15: [
    ['Trace what a pathname names', 'When discussing file behavior, distinguish pathname, inode and data.', 'dir|Pathname', 'db|Inode record', 'disk|Data blocks'],
  ],
  p16: [
    ['Pick the inspection tool', 'Use ls for entries, stat for metadata, and file for content type.', 'dir|ls', 'db|stat', 'file|file'],
  ],
  p17: [
    ['Verify before changing files', 'Check the destination, confirm permissions, and validate the result after a change.', 'dir|Confirm target', 'auth|Check access', 'file|Verify result'],
  ],
};
for (const [part, rows] of Object.entries(filesGuideStills)) {
  rows.forEach(([title, caption, ...nodes], index) => {
    filesDiagrams['files/guide/m02/' + part + '/s' + (index + 1)] = still(title, caption, ...nodes);
  });
}
const filesFrame = (step, beat, title, caption) => ({ lesson: 'files', step, beat, title, caption });
Object.assign(filesDiagrams, {
  'files/overview': filesFrame(0, 4, 'Put a file in the project', 'Copying the README puts a copy in the project directory while keeping the source.'),
  'files/mkdir': filesFrame(1, 4, 'Create nested directories', 'mkdir -p creates the child and any missing parent.'),
  'files/touch': filesFrame(2, 2, 'Update an existing file', 'touch can update a file timestamp without rewriting its contents.'),
  'files/inspect-ls-stat-file': still('Three inspection views', 'ls shows entries, stat reads metadata and file inspects content type.', 'dir|Directory listing', 'db|Metadata', 'file|Content type'),
  'files/editing-nano-vim': still('Edit and save', 'An editor loads a file into a buffer and writes changes when you save.', 'file|Original file', 'proc|Editor buffer', 'disk|Saved data'),
  'files/cp': filesFrame(5, 1, 'Source and copy', 'cp creates a destination copy and leaves the original in place.'),
  'files/mv': filesFrame(6, 2, 'Move a directory entry', 'mv relocates the file to the destination path.'),
  'files/links-ln-ln-s': still('Two ways to refer to a file', 'A hard link names an inode, while a symbolic link contains a target path.', 'db|Inode', 'file|Target pathname', 'dir|Directory entries'),
  'files/rm': filesFrame(8, 3, 'Confirm removal', 'Interactive removal asks for confirmation before deleting an entry.'),
  'files/find': filesFrame(9, 1, 'Search by name', 'find walks the directory tree and reports entries matching the name test.'),
  'files/archive-tar-gzip': still('Archive and compression', 'tar collects files into an archive, and gzip compresses the archive stream.', 'dir|Project files', 'file|tar archive', 'pkg|Compressed archive'),
  'files/recap': filesFrame(11, 6, 'Verify the project tree', 'After creating and moving files, find confirms the path you expect.'),
});

