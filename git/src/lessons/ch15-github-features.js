import { LEGEND, term } from './_kit.js';

const node = (kind, label, offset, depth = 40) => ({
  kind, label,
  x: (offset / 29.44 + depth / 17) / 2,
  y: (depth / 17 - offset / 29.44) / 2,
});

const nodes = {
  report: node('sheet', 'Bug report', -230),
  issue: node('issueTicket', 'Issue #42', 0),
  closed: node('issueTicket', 'Issue #42', 230),
  label: node('labelTags', 'bug label', -230, -36),
  assignee: node('person', 'Ada', 230, -34),
  milestone: node('nameTag', 'v1.5 milestone', 230, 108),
  pr: node('requestEnvelope', 'PR #43', -230),
  main: node('historyRail', 'main · default', 0),
  release: node('branchFlag', 'release/1.4', 0),
  todo: node('syncShelf', 'Todo', -230),
  doing: node('syncShelf', 'In Progress', 0),
  done: node('syncShelf', 'Done', 230),
  board: node('syncShelf', 'Release board', 230),
  form: node('doc', 'Bug form', 0),
  fields: node('prDesk', 'Submitted report', 230),
  question: node('person', 'Sam', -230),
  discussion: node('commentPin', 'Q&A discussion', 0),
  answer: node('noticeBoard', 'Accepted answer', 230),
  followup: node('issueTicket', 'Follow-up issue', 230),
};

const link = (from, to, label) => ({ from, to, label, route: 'straight' });
const blocked = (from, to, label) => ({ ...link(from, to, label), style: 'off', heads: 'none' });
const carry = (from, to, label) => ({ id: from + '-' + to, from, to, label, look: 'photo', at: 130, dur: 1050 });
const badge = (text, tone = 'green') => ({ text, tone });

function beat(beatLabel, caption, show, stage, state, lines, visual = {}) {
  return {
    beatLabel, caption, show, metrics: { stage, state },
    illustrated: true, syncLayout: true, edges: [], items: [], badges: {}, states: {},
    panels: [term(lines, { title: 'GitHub example · notes-app' })], ...visual,
  };
}

const rows = [
  ['Overview', 'Issues & Projects overview', [
    'A user reports that searching for a blank phrase crashes notes-app.',
    'You’ll record the bug, track the fix, and answer related questions.',
  ], 'An issue records work. A project organizes it. A discussion makes room for conversation.', [
    beat('Capture the bug', 'The report becomes an issue the team can assign and track.',
      ['report', 'issue'], 'Issues', 'Open', ['# New issue #42 · Blank search crashes'],
      { edges: [link('report', 'issue', 'Record work')], items: [carry('report', 'issue', 'Bug details')], badges: { issue: badge('Open') } }),
    beat('Plan work on a board', 'The project board shows where the issue sits in the team’s workflow.',
      ['todo', 'doing', 'done'], 'Project', 'Todo', ['# Notes release board · grouped by Status', '# Issue #42 · Todo'],
      { badges: { todo: badge('#42 · Todo', 'amber') } }),
    beat('Give questions a home', 'A related usage question starts a Q&A discussion.',
      ['question', 'discussion'], 'Discussions', 'Question posted', ['# Q&A · Can I search for more than one word?'],
      { edges: [link('question', 'discussion', 'Ask a question')], items: [carry('question', 'discussion', 'Search question')] }),
  ]],
  ['Issues', 'Organize issues', [
    'A useful issue says what happened, what you expected, and how to reproduce it.',
    'A label classifies the issue. An assignee takes responsibility. A milestone groups related work.',
  ], 'Choose each field for its purpose. A milestone does not assign an owner.', [
    beat('Write a reproducible report', 'The reporter includes a blank search, a crash, and the expected result.',
      ['report', 'issue'], 'Issue #42', 'Open', ['# Reproduce: submit a blank search', '# Actual: app crashes', '# Expected: app asks for a search term'],
      { edges: [link('report', 'issue', 'Save report')], items: [carry('report', 'issue', 'Reproduction steps')] }),
    beat('Classify the problem', 'The bug label makes the issue easier to find alongside similar reports.',
      ['label', 'issue'], 'Issue #42', 'Labeled bug', ['# Labels → bug', '# Example issue filter: is:issue is:open label:bug'],
      { edges: [link('label', 'issue', 'Apply label')], items: [carry('label', 'issue', 'bug')], badges: { issue: badge('bug', 'amber') } }),
    beat('Assign a person', 'The team assigns Ada to investigate and fix the crash.',
      ['issue', 'assignee'], 'Issue #42', 'Assigned to Ada', ['# Assignees → Ada'],
      { edges: [link('issue', 'assignee', 'Assign work')], items: [carry('issue', 'assignee', 'Issue #42')] }),
    beat('Group work for a release', 'The issue joins the v1.5 milestone with other planned release work.',
      ['issue', 'milestone'], 'Issue #42', 'Milestone v1.5', ['# Milestone → v1.5', '# Issue #42 remains open'],
      { edges: [link('issue', 'milestone', 'Track in v1.5')], items: [carry('issue', 'milestone', '#42')] }),
  ]],
  ['Link an issue', 'Connect issues and pull requests', [
    'Write #42 to refer to issue 42 in the same repository.',
    'Use Closes #42 in the PR description when a default-branch merge should close the issue.',
  ], 'Opening the PR leaves the issue open. The qualifying merge closes it.', [
    beat('Mention only', 'A plain #42 reference points readers to the issue and leaves it open.',
      ['pr', 'closed'], 'PR description', 'Issue open', ['# PR #43 description: Related to #42'],
      { edges: [link('pr', 'closed', 'Reference only')], badges: { closed: badge('Open', 'amber') } }),
    beat('Add the closing keyword', 'The PR targets main, the default branch. Closes #42 creates a closing link.',
      ['pr', 'main', 'closed'], 'Base: main', 'Linked · open', ['# PR #43 description: Closes #42', '# Base: main (default)', '# Issue #42 stays open until merge'],
      { edges: [link('pr', 'main', 'Targets main'), blocked('main', 'closed', 'Await merge')], badges: { closed: badge('Open', 'amber') } }),
    beat('Check a different base', 'In an alternate PR to release/1.4, the description’s closing keyword is ignored.',
      ['pr', 'release', 'closed'], 'Base: release/1.4', 'Issue stays open', ['# Alternate example: Closes #42', '# Base: release/1.4 (not default)', '# Merge does not close #42'],
      { edges: [link('pr', 'release', 'Targets release'), blocked('release', 'closed', 'No closure')], badges: { closed: badge('Open', 'amber') } }),
    beat('Merge into main', 'The original linked PR merges into main and GitHub closes issue #42.',
      ['pr', 'main', 'closed'], 'Base: main', 'Issue closed', ['# Merge PR #43 into main', '# Issue #42 → Closed'],
      { edges: [link('pr', 'main', 'Merge fix'), link('main', 'closed', 'Close issue')], items: [carry('main', 'closed', 'Merged fix')], badges: { closed: badge('Closed') } }),
  ]],
  ['Projects boards', 'Track work with Projects', [
    'Projects can show repository issues and pull requests in a table, board, or roadmap.',
    'This board groups cards by Status. Moving a card updates that field.',
  ], 'Project Status and issue state are separate unless status sync or a workflow connects them.', [
    beat('Add the existing issue', 'Ada adds issue #42 as a project item, keeping its link to the repository.',
      ['issue', 'board'], 'Release board', 'Item added', ['# Add item → select notes-app issue #42', '# The board links to the existing issue'],
      { edges: [link('issue', 'board', 'Add existing issue')], items: [carry('issue', 'board', 'Issue #42')] }),
    beat('Move the issue to In Progress', 'Ada starts work and moves the same item from Todo to In Progress.',
      ['todo', 'doing', 'done'], 'Release board', 'In Progress', ['# Status on issue #42’s project item: Todo → In Progress'],
      { edges: [link('todo', 'doing', 'Move item')], items: [carry('todo', 'doing', '#42')], badges: { doing: badge('#42 · In Progress', 'amber') } }),
    beat('Mark work Done', 'After the fix merges, Ada marks the project item Done in this manual workflow.',
      ['todo', 'doing', 'done'], 'Release board', 'Done', ['# Issue #42 was closed by the linked PR merge', '# Project Status: In Progress → Done (manual)'],
      { edges: [link('doing', 'done', 'Move item')], items: [carry('doing', 'done', '#42')], badges: { done: badge('#42 · Done') } }),
  ]],
  ['Issue templates', 'Guide issue reports', [
    'A Markdown template pre-fills a report. A YAML issue form provides named fields.',
    'Keep forms in .github/ISSUE_TEMPLATE on the repository’s default branch.',
  ], 'Ask for the smallest reproducible example and request logs with sensitive details removed.', [
    beat('Set up the form', 'The repository offers a bug form with a required reproduction field.',
      ['report', 'form'], 'Bug form', 'Available', ['# .github/ISSUE_TEMPLATE/bug.yml', '# Field: Steps to reproduce', '# Validation: required'],
      { edges: [link('report', 'form', 'Define fields')], badges: { form: badge('Required field', 'amber') } }),
    beat('Show the missing field', 'The reporter leaves the required field empty. The form cannot submit.',
      ['form', 'fields'], 'Bug form', 'Submission blocked', ['# Missing required field: Steps to reproduce'],
      { edges: [blocked('form', 'fields', 'Missing steps')], badges: { form: badge('Steps required', 'red') } }),
    beat('Submit structured details', 'The reporter adds the reproduction steps and submits a usable issue report.',
      ['form', 'fields'], 'Bug form', 'Issue submitted', ['# Steps: Open search and submit an empty phrase', '# Expected: Request a search term', '# Actual: App crashes'],
      { edges: [link('form', 'fields', 'Submit report')], items: [carry('form', 'fields', 'Completed report')], badges: { fields: badge('Issue created') } }),
  ]],
  ['Discussions', 'Use GitHub Discussions', [
    'Discussions work well for questions, ideas, and open-ended conversations.',
    'Use an issue when the team has a specific bug or task to track.',
  ], 'In a Q&A category, an accepted answer stays visible to other readers.', [
    beat('Choose Q&A', 'Sam asks how multi-word search works in a repository with Discussions enabled.',
      ['question', 'discussion'], 'Q&A', 'Open question', ['# Discussions → Q&A', '# Question: Can I search for more than one word?'],
      { edges: [link('question', 'discussion', 'Post question')], items: [carry('question', 'discussion', 'Usage question')] }),
    beat('Mark a helpful answer', 'The answer explains current behavior. Sam marks it as the accepted answer.',
      ['discussion', 'answer'], 'Q&A', 'Answered', ['# Reply: Search matches a phrase in this example app', '# Sam marks the reply as the answer'],
      { edges: [link('discussion', 'answer', 'Mark answer')], badges: { answer: badge('Accepted') } }),
    beat('Track a concrete improvement', 'The team creates a separate issue to document phrase search and links the discussion.',
      ['discussion', 'followup'], 'Follow-up', 'Task tracked', ['# New issue: Document phrase search', '# Link back to the Q&A for context'],
      { edges: [link('discussion', 'followup', 'Link context')], items: [carry('discussion', 'followup', 'Documentation task')] }),
  ]],
  ['Recap', 'Recap', [
    'Capture actionable work as an issue, then use a project to show its progress.',
    'Link the fixing PR and keep open-ended questions in Discussions.',
  ], 'Pick the artifact that matches your goal, then verify the issue and project states separately.', [
    beat('Capture and plan', 'A structured issue gives the project a clear, actionable item to track.',
      ['report', 'issue', 'board'], 'Issues + Projects', 'Planned', ['# Capture issue #42, label it bug, assign Ada, and add it to the release project'],
      { edges: [link('report', 'issue', 'File issue'), link('issue', 'board', 'Add to board')] }),
    beat('Close work with evidence', 'The fixing PR merges into main and closes the linked issue.',
      ['pr', 'main', 'closed'], 'Pull requests', 'Issue closed', ['# Closes #42', '# Merge PR #43 into main', '# Check the board’s Status field separately'],
      { edges: [link('pr', 'main', 'Merge fix'), link('main', 'closed', 'Close #42')], items: [carry('main', 'closed', 'Merged fix')], badges: { closed: badge('Closed') } }),
    beat('Keep answers discoverable', 'The usage answer stays in Q&A and the documentation task has its own issue.',
      ['discussion', 'followup'], 'Discussions', 'Answer + task', ['# Q&A: accepted answer', '# Follow-up issue: Document phrase search'],
      { edges: [link('discussion', 'followup', 'Link follow-up')], badges: { discussion: badge('Answered') } }),
  ]],
];

export default {
  'github-features': {
    subtitle: 'Take a notes-app bug from its first report through a tracked and verified fix.',
    minutes: 26,
    nodes,
    legend: LEGEND,
    metrics: [{ id: 'stage', label: 'Location', icon: 'folder' }, { id: 'state', label: 'State', icon: 'list' }],
    learn: rows.slice(1, -1).map(([text], index) => ({ text, at: index + 1 })),
    steps: rows.map(([short, title, body, text, frames], index) => ({
      short, title, body, callout: { type: 'key', text },
      tag: index === 0 ? 'setup' : index === rows.length - 1 ? 'recap' : 'technique',
      ...frames[0],
      reveal: frames.slice(1).map((frame, i) => ({ ...frame, after: (i + 1) * 2700 })),
    })),
  },
};
