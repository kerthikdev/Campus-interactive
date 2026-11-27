export const module2PracticalLabs = [
  {
    "id": "lab1",
    "lessonId": "l_2_10",
    "title": "Lab 1 · File and directory operations",
    "tasks": [
      "Create a Linux practice workspace under your home directory",
      "Create nested directories using mkdir -p",
      "Create files using touch, echo and heredocs",
      "Inspect files using ls, stat and file",
      "Copy, rename and move test files",
      "Delete only the designated test files"
    ]
  },
  {
    "id": "lab2",
    "lessonId": "l_2_2",
    "title": "Lab 2 · Hard links and symbolic links",
    "tasks": [
      "Create a source file",
      "Create a hard link and compare inode numbers",
      "Create a symbolic link and inspect its target",
      "Modify the source and verify both links",
      "Remove the original pathname and observe behavior",
      "Explain why the hard link survives"
    ]
  },
  {
    "id": "lab3",
    "lessonId": "l_2_3",
    "title": "Lab 3 · File attributes",
    "tasks": [
      "Identify the filesystem using findmnt",
      "Create a disposable configuration file",
      "Inspect attributes using lsattr",
      "Test immutable behavior if supported",
      "Remove the immutable attribute",
      "Test append-only behavior if supported"
    ]
  },
  {
    "id": "lab4",
    "lessonId": "l_2_4",
    "title": "Lab 4 · FHS exploration",
    "tasks": [
      "Inspect /etc, /var, /usr and /opt",
      "Locate SSH server configuration",
      "Locate application and system logs",
      "Inspect /proc and /sys",
      "Find the executable path of python3",
      "Document appropriate locations for application code, config and data"
    ]
  },
  {
    "id": "lab5",
    "lessonId": "l_2_13",
    "title": "Lab 5 · Production deployment structure",
    "tasks": [
      "Create an isolated application release directory",
      "Create two release versions",
      "Create a current symbolic link",
      "Switch current to the new release",
      "Verify the target and simulate rollback",
      "Explain atomic rename limitations"
    ]
  },
  {
    "id": "lab6",
    "lessonId": "l_2_14",
    "title": "Lab 6 · Troubleshooting",
    "tasks": [
      "Create a deliberately dangling symbolic link",
      "Diagnose it with readlink and ls",
      "Create a missing-directory failure",
      "Repair it safely",
      "Inspect disk and inode utilization",
      "Document root cause and prevention"
    ]
  }
];
const known = new Set(module2PracticalLabs.flatMap(lab=>lab.tasks.map((_,index)=>`${lab.id}-${index}`)));
const key=(userId:string)=>`oriviancampus_module2_labs_${userId}`;
export function getModule2LabChecks(userId:string): Set<string> {
  try {
    const value:unknown=JSON.parse(localStorage.getItem(key(userId))||'[]');
    return new Set(Array.isArray(value)?value.filter((id):id is string=>typeof id==='string'&&known.has(id)):[]);
  } catch { return new Set(); }
}
export function saveModule2LabChecks(userId:string, ids:Set<string>) {
  localStorage.setItem(key(userId),JSON.stringify([...ids].filter(id=>known.has(id))));
}
