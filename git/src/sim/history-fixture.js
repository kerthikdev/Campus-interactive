// Captured from a disposable, dated Git repository for the notes-app exercise.
export const photos = [
  {
    "hash": "688dc5c",
    "fullHash": "688dc5ccc242112f5bc261bc17a45c99e98d2c09",
    "parents": [],
    "parent": null,
    "author": "Ada Lovelace",
    "email": "ada@example.com",
    "stamp": "2026-12-04 09:00:00 +0530",
    "date": "Fri Dec 4 09:00:00 2026 +0530",
    "msg": "Start notes-app",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm install.\n",
      "app.js": "export const app = \"notes\";\n"
    },
    "changed": [
      "README.md",
      "app.js"
    ]
  },
  {
    "hash": "045fad8",
    "fullHash": "045fad875a9eb2dac7d4ad7b6efee67eaf21fde3",
    "parents": [
      "688dc5c"
    ],
    "parent": "688dc5c",
    "author": "Ada Lovelace",
    "email": "ada@example.com",
    "stamp": "2026-12-04 10:30:00 +0530",
    "date": "Fri Dec 4 10:30:00 2026 +0530",
    "msg": "Add working search",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm install.\n",
      "app.js": "export const app = \"notes\";\n",
      "search.js": "export function search(params, notes) {\n  const q = params.get(\"q\");\n  return notes.filter(note => note.includes(q));\n}\n"
    },
    "changed": [
      "search.js"
    ]
  },
  {
    "hash": "e548a3d",
    "fullHash": "e548a3d25547762a456469df077f5a66a0b0f1e5",
    "parents": [
      "045fad8"
    ],
    "parent": "045fad8",
    "author": "Ada Lovelace",
    "email": "ada@example.com",
    "stamp": "2026-12-05 11:02:00 +0530",
    "date": "Sat Dec 5 11:02:00 2026 +0530",
    "msg": "Add notes list",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm install.\n",
      "app.js": "export const app = \"notes\";\nexport const layout = \"list\";\n",
      "search.js": "export function search(params, notes) {\n  const q = params.get(\"q\");\n  return notes.filter(note => note.includes(q));\n}\n"
    },
    "changed": [
      "app.js"
    ]
  },
  {
    "hash": "8c19034",
    "fullHash": "8c19034ca8050caddfd36161e1e98ca385a85480",
    "parents": [
      "e548a3d"
    ],
    "parent": "e548a3d",
    "author": "Ada Lovelace",
    "email": "ada@example.com",
    "stamp": "2026-12-06 09:00:00 +0530",
    "date": "Sun Dec 6 09:00:00 2026 +0530",
    "msg": "Update setup instructions",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm instal.\n",
      "app.js": "export const app = \"notes\";\nexport const layout = \"list\";\n",
      "search.js": "export function search(params, notes) {\n  const q = params.get(\"q\");\n  return notes.filter(note => note.includes(q));\n}\n"
    },
    "changed": [
      "README.md"
    ]
  },
  {
    "hash": "4c4f401",
    "fullHash": "4c4f401ddf7328dac0e45c3b9f4b79e66ea17b97",
    "parents": [
      "8c19034"
    ],
    "parent": "8c19034",
    "author": "Ada Lovelace",
    "email": "ada@example.com",
    "stamp": "2026-12-07 09:00:00 +0530",
    "date": "Mon Dec 7 09:00:00 2026 +0530",
    "msg": "Fix login crash",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm instal.\n",
      "app.js": "export const app = \"notes\";\nexport const layout = \"list\";\nexport const login = \"ready\";\n",
      "search.js": "export function search(params, notes) {\n  const q = params.get(\"q\");\n  return notes.filter(note => note.includes(q));\n}\n"
    },
    "changed": [
      "app.js"
    ]
  },
  {
    "hash": "af20030",
    "fullHash": "af20030a1793c308db85b2ede51d59e911a41b30",
    "parents": [
      "045fad8"
    ],
    "parent": "045fad8",
    "author": "Sam",
    "email": "sam@example.com",
    "stamp": "2026-12-05 16:40:11 +0530",
    "date": "Sat Dec 5 16:40:11 2026 +0530",
    "msg": "Add search box",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm install.\n",
      "app.js": "export const app = \"notes\";\n",
      "search.js": "export function search(params, notes) {\n  // Search the titles.\n  // The UI supplies URL parameters.\n  // Empty searches show all notes.\n\n  const input = params.get(\"q\");\n  if (!input) return notes;\n\n  // The input comes from the search box.\n  const titles = notes.map(note => note.title);\n\n  const query = params.get(\"q\");\n  return titles.filter(title => title.includes(query ?? \"\"));\n}\n"
    },
    "changed": [
      "search.js"
    ]
  },
  {
    "hash": "1ae57db",
    "fullHash": "1ae57db3a802764679f49cc452402966f2b6bc4b",
    "parents": [
      "af20030"
    ],
    "parent": "af20030",
    "author": "Sam",
    "email": "sam@example.com",
    "stamp": "2026-12-06 16:40:11 +0530",
    "date": "Sun Dec 6 16:40:11 2026 +0530",
    "msg": "Rename query param",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm install.\n",
      "app.js": "export const app = \"notes\";\n",
      "search.js": "export function search(params, notes) {\n  // Search the titles.\n  // The UI supplies URL parameters.\n  // Empty searches show all notes.\n\n  const input = params.get(\"q\");\n  if (!input) return notes;\n\n  // The input comes from the search box.\n  const titles = notes.map(note => note.title);\n\n  const query = params.get(\"query\");\n  return titles.filter(title => title.includes(query ?? \"\"));\n}\n"
    },
    "changed": [
      "search.js"
    ]
  },
  {
    "hash": "b5814c8",
    "fullHash": "b5814c8cfd0b96ce7f9cb355fad6f97c5336832a",
    "parents": [
      "4c4f401",
      "1ae57db"
    ],
    "parent": "4c4f401",
    "author": "Ada Lovelace",
    "email": "ada@example.com",
    "stamp": "2026-12-07 10:12:03 +0530",
    "date": "Mon Dec 7 10:12:03 2026 +0530",
    "msg": "Merge branch 'search'",
    "snapshot": {
      "README.md": "# Notes app\n\nRun npm instal.\n",
      "app.js": "export const app = \"notes\";\nexport const layout = \"list\";\nexport const login = \"ready\";\n",
      "search.js": "export function search(params, notes) {\n  // Search the titles.\n  // The UI supplies URL parameters.\n  // Empty searches show all notes.\n\n  const input = params.get(\"q\");\n  if (!input) return notes;\n\n  // The input comes from the search box.\n  const titles = notes.map(note => note.title);\n\n  const query = params.get(\"query\");\n  return titles.filter(title => title.includes(query ?? \"\"));\n}\n"
    },
    "changed": [
      "search.js"
    ]
  }
];
export const graph = [
  "*   b5814c8 (HEAD -> main) Merge branch 'search'",
  "|\\  ",
  "| * 1ae57db (search) Rename query param",
  "| * af20030 Add search box",
  "* | 4c4f401 Fix login crash",
  "* | 8c19034 Update setup instructions",
  "* | e548a3d Add notes list",
  "|/  ",
  "* 045fad8 Add working search",
  "* 688dc5c Start notes-app"
];
export const fullGraph = [
  "*   commit b5814c8cfd0b96ce7f9cb355fad6f97c5336832a (HEAD -> main)",
  "|\\  Merge: 4c4f401 1ae57db",
  "| | Author: Ada Lovelace <ada@example.com>",
  "| | Date:   Mon Dec 7 10:12:03 2026 +0530",
  "| | ",
  "| |     Merge branch 'search'",
  "| | ",
  "| * commit 1ae57db3a802764679f49cc452402966f2b6bc4b (search)",
  "| | Author: Sam <sam@example.com>",
  "| | Date:   Sun Dec 6 16:40:11 2026 +0530",
  "| | ",
  "| |     Rename query param",
  "| | ",
  "| * commit af20030a1793c308db85b2ede51d59e911a41b30",
  "| | Author: Sam <sam@example.com>",
  "| | Date:   Sat Dec 5 16:40:11 2026 +0530",
  "| | ",
  "| |     Add search box",
  "| | ",
  "* | commit 4c4f401ddf7328dac0e45c3b9f4b79e66ea17b97",
  "| | Author: Ada Lovelace <ada@example.com>",
  "| | Date:   Mon Dec 7 09:00:00 2026 +0530",
  "| | ",
  "| |     Fix login crash",
  "| | ",
  "* | commit 8c19034ca8050caddfd36161e1e98ca385a85480",
  "| | Author: Ada Lovelace <ada@example.com>",
  "| | Date:   Sun Dec 6 09:00:00 2026 +0530",
  "| | ",
  "| |     Update setup instructions",
  "| | ",
  "* | commit e548a3d25547762a456469df077f5a66a0b0f1e5",
  "|/  Author: Ada Lovelace <ada@example.com>",
  "|   Date:   Sat Dec 5 11:02:00 2026 +0530",
  "|   ",
  "|       Add notes list",
  "| ",
  "* commit 045fad875a9eb2dac7d4ad7b6efee67eaf21fde3",
  "| Author: Ada Lovelace <ada@example.com>",
  "| Date:   Fri Dec 4 10:30:00 2026 +0530",
  "| ",
  "|     Add working search",
  "| ",
  "* commit 688dc5ccc242112f5bc261bc17a45c99e98d2c09",
  "  Author: Ada Lovelace <ada@example.com>",
  "  Date:   Fri Dec 4 09:00:00 2026 +0530",
  "  ",
  "      Start notes-app"
];
