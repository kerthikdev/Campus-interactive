import { LEGEND, term } from './_kit.js';

const node = (kind, label, left, depth = 40) => ({
  kind, label, x: (left / 29.44 + depth / 17) / 2, y: (depth / 17 - left / 29.44) / 2,
});

const nodes = {
  desk: node('desk', 'Working tree', -230),
  drawer: node('vault', 'Local stash', 0),
  draft: node('sheet', 'Draft notes', 230),
  light: node('nameTag', 'Lightweight ref', -230, -30),
  annotated: node('nameTag', 'Annotated ref', -230, 110),
  record: node('idcard', 'Tag object', 0, 110),
  commit: node('photo', 'Tested commit', 230, -30),
  local: node('syncShelf', 'Local tags', -230),
  remote: node('githubRooms', 'Tags on origin', 230),
  publishedTag: node('githubRooms', 'Tag on origin', -230),
  page: node('githubWindow', 'Release page', 0),
  notes: node('doc', 'Release notes', -230),
  asset: node('folder', 'Download', 230),
};

const edge = (from, to, label) => ({ from, to, label, route: 'straight' });
const cargo = (from, to, label, at = 120) => ({
  id: from + '-' + to, from, to, label, look: 'photo', at, dur: 1050,
});
const badge = (node, text, tone = 'green') => ({ [node]: { text, tone } });

function frame(beatLabel, caption, show, metrics, scene = {}) {
  const { lines = [], ...visual } = scene;
  const [work, tag, release] = metrics;
  return {
    beatLabel, caption, show, metrics: { work, tag, release },
    illustrated: true, syncLayout: true, edges: [], items: [], badges: {}, states: {},
    panels: [term(lines, { title: 'Example · notes-app' })], ...visual,
  };
}

const namedStash = 'stash@{0}: On main: draft notes';
const tagRef = 'refs/tags/v1.4.0';
const pushTag = '$ git push origin refs/tags/v1.4.0';

const steps = [
  ['Overview', 'Stash, Tags & Releases overview', [
    'Ada needs to pause her notes-app edits and publish a tested version.',
    'A stash parks unfinished edits. A tag names a commit. A release gives users notes and downloads.',
  ], 'Keep unfinished work separate from the version you ship.', [
    frame('Park the draft', 'Ada saves her unfinished edits locally so she can work on a clean tree.',
      ['desk', 'drawer'], ['Stashed', '—', '—'], {
        edges: [edge('desk', 'drawer', 'Save edits')], items: [cargo('desk', 'drawer', 'Draft edits')],
        badges: badge('drawer', '1 entry'), lines: ['$ git stash push -m "draft notes"', 'Saved working directory and index state On main: draft notes'],
      }),
    frame('Name a tested commit', 'The version tag points to the tested commit through an annotated tag object.',
      ['annotated', 'record', 'commit'], ['Stashed', 'Local', '—'], {
        edges: [edge('annotated', 'record', 'Names'), edge('record', 'commit', 'Targets')],
        badges: badge('commit', 'v1.4.0'), lines: ['$ git tag -a v1.4.0 -m "Notes search" HEAD'],
      }),
    frame('Give users a download', 'After the tag is on GitHub, a release page links notes and a build.',
      ['publishedTag', 'page', 'asset'], ['Stashed', 'On origin', 'Published'], {
        edges: [edge('page', 'publishedTag', 'Uses tag'), edge('page', 'asset', 'Offers download')],
        badges: badge('page', 'Published'), lines: ['# GitHub release for v1.4.0', '# Release notes and notes-app.zip'],
      }),
  ]],
  ['Stash', 'Save work temporarily', [
    'Stashing saves tracked changes from your working tree and index. Your branch tip stays put.',
    'Add <code>-u</code> to include untracked files. Ignored files still stay out.',
  ], '<code>apply</code> keeps the entry. <code>pop</code> removes it after successful restoration.', [
    frame('Inspect the draft', 'The working tree has a tracked edit and a new untracked draft.',
      ['desk', 'draft', 'drawer'], ['2 changes', '—', '—'], {
        badges: badge('desk', 'Uncommitted', 'amber'),
        lines: ['$ git status --short', ' M notes.js', '?? draft.md'],
      }),
    frame('Stash both files', 'The edit and untracked draft move into one local stash entry.',
      ['desk', 'drawer'], ['Clean tree', '—', '—'], {
        edges: [edge('desk', 'drawer', 'Save both files')], items: [cargo('desk', 'drawer', 'Draft edits')],
        badges: { ...badge('desk', 'Clean'), ...badge('drawer', '1 entry') },
        lines: ['$ git stash push -u -m "draft notes"', 'Saved working directory and index state On main: draft notes', '$ git status --short'],
      }),
    frame('Find the entry', 'List shows the newest entry as stash@{0}. Nothing moves.',
      ['drawer'], ['Clean tree', '—', '—'], {
        badges: badge('drawer', 'stash@{0}'), lines: ['$ git stash list', namedStash],
      }),
    frame('Apply keeps a copy', 'The draft returns to the tree. The stash entry stays available.',
      ['desk', 'drawer'], ['Restored', '—', '—'], {
        edges: [edge('drawer', 'desk', 'Restore copy')], items: [cargo('drawer', 'desk', 'Draft edits')],
        badges: badge('drawer', 'Entry kept'),
        lines: ["$ git stash apply 'stash@{0}'", '$ git status --short', ' M notes.js', '?? draft.md', '$ git stash list', namedStash],
      }),
    frame('Pop from a clean tree', 'From the saved state again, pop restores the draft and removes the entry.',
      ['desk', 'drawer'], ['Restored', '—', '—'], {
        edges: [edge('drawer', 'desk', 'Restore and remove')], items: [cargo('drawer', 'desk', 'Draft edits')],
        badges: badge('drawer', 'Empty'),
        lines: ['# Alternate path from the clean tree before apply', "$ git stash pop 'stash@{0}'", '$ git stash list', '# No entries remain'],
      }),
    frame('Conflict keeps the entry', 'In a separate example, overlapping edits cause a conflict. Pop keeps the entry.',
      ['desk', 'drawer'], ['Resolve conflict', '—', '—'], {
        edges: [{ ...edge('drawer', 'desk', 'Conflicting edits'), heads: 'none', style: 'off' }],
        badges: { ...badge('desk', 'Conflict', 'red'), ...badge('drawer', 'Entry kept') },
        lines: ["$ git stash pop 'stash@{0}'", 'CONFLICT (content): Merge conflict in notes.js', 'The stash entry is kept in case you need it again.'],
      }),
  ]],
  ['Tag types', 'Lightweight and annotated tags', [
    'A lightweight tag is a name that points directly to an object, usually a commit.',
    'An annotated tag points to a tag object. That object stores a tagger, date, and message.',
  ], 'Use an annotated tag for a release. The tag stays at its commit as the branch advances.', [
    frame('Point directly', 'A lightweight ref points straight to the tested commit.',
      ['light', 'commit'], ['—', 'Lightweight', '—'], {
        edges: [edge('light', 'commit', 'Points to commit')],
        lines: ['$ git tag tested-build HEAD', '$ git cat-file -t tested-build', 'commit'],
      }),
    frame('Add a tag object', 'The annotated ref points to a separate object that points to the same commit.',
      ['annotated', 'record', 'commit'], ['—', 'Annotated', '—'], {
        edges: [edge('annotated', 'record', 'Names object'), edge('record', 'commit', 'Targets commit')],
        lines: ['$ git tag -a v1.4.0 -m "Notes search" HEAD', '$ git cat-file -t v1.4.0', 'tag'],
      }),
    frame('Compare both paths', 'Both names lead to the same commit. Only the annotated path has a tag object.',
      ['light', 'annotated', 'record', 'commit'], ['—', 'Same target', '—'], {
        edges: [edge('light', 'commit', 'Direct'), edge('annotated', 'record', 'Metadata'), edge('record', 'commit', 'Target')],
        lines: ['$ git show v1.4.0', '# Shows the tag details and its target commit', '$ git rev-parse v1.4.0^{} tested-build', '# Both resolve to the same commit'],
      }),
  ]],
  ['Push tags', 'Publish a tag', [
    'Tags are local until you publish them. A normal branch push usually leaves them local.',
    'An explicit tag ref pushes just the version you name.',
  ], '<code>--tags</code> pushes all local tags. Avoid moving a version tag people already use.', [
    frame('Branch push only', 'The branch reaches origin. In this setup, both local tags stay local.',
      ['local', 'remote'], ['—', 'Local only', '—'], {
        edges: [{ ...edge('local', 'remote', 'No tag update'), heads: 'none', style: 'off' }],
        badges: badge('local', '2 local tags', 'amber'), lines: ['$ git push origin main', '# No tag push configured'],
      }),
    frame('Send one version', 'The version tag crosses to origin. The tested-build tag stays local.',
      ['local', 'remote'], ['—', 'On origin', '—'], {
        edges: [edge('local', 'remote', 'Push one tag')], items: [cargo('local', 'remote', 'v1.4.0')],
        badges: badge('remote', 'v1.4.0'), lines: [pushTag, ' * [new tag]         v1.4.0 -> v1.4.0'],
      }),
    frame('Check the remote tag', 'Read the tag directly from origin. This check sends no update.',
      ['remote'], ['—', 'Verified', '—'], {
        badges: badge('remote', 'Tag exists'),
        lines: ['$ git ls-remote --refs --tags origin refs/tags/v1.4.0', '# One row ending in ' + tagRef],
      }),
  ]],
  ['Releases', 'GitHub Releases and semantic versioning', [
    'A GitHub release describes a tagged version. It can include notes and downloadable builds.',
    'Semantic versioning uses MAJOR.MINOR.PATCH for changes to a declared public API.',
  ], 'Breaking changes bump MAJOR, compatible features bump MINOR, and compatible fixes bump PATCH.', [
    frame('Choose the next version', 'Search is a compatible feature, so Ada plans v1.4.0 after v1.3.2.',
      ['commit'], ['—', 'v1.4.0', 'Planned'], {
        badges: badge('commit', 'Next: v1.4.0', 'amber'),
        lines: ['# Prior version: v1.3.2', '# Compatible addition: notes search', '# Next version: v1.4.0'],
      }),
    frame('Draft from the tag', 'Ada selects the existing tag. The release stays a draft while she edits notes.',
      ['page', 'remote'], ['—', 'On origin', 'Draft'], {
        edges: [edge('page', 'remote', 'Uses existing tag')],
        badges: badge('page', 'Draft', 'amber'), lines: ['# GitHub → Releases → Draft a new release', '# Choose existing tag v1.4.0'],
      }),
    frame('Add notes and attach a build', 'Release notes describe search. The ZIP file becomes a downloadable asset.',
      ['notes', 'page', 'asset'], ['—', 'On origin', 'Draft'], {
        edges: [edge('notes', 'page', 'Add notes'), edge('asset', 'page', 'Attach build')],
        items: [cargo('notes', 'page', 'Notes'), cargo('asset', 'page', 'ZIP build', 760)],
        lines: ['# Notes: Search saved notes', '# Asset: notes-app.zip'],
      }),
    frame('Publish the release', 'Users can read the notes and download the attached build from the release page.',
      ['page', 'asset'], ['—', 'On origin', 'Published'], {
        edges: [edge('page', 'asset', 'Download build')], badges: badge('page', 'Published'),
        lines: ['# GitHub → Publish release', '# Verify the tag, notes, and uploaded build'],
      }),
  ]],
  ['Recap', 'Recap', [
    'Park unfinished edits, test a commit, and publish an annotated version tag.',
    'Create the GitHub release from that tag, then restore your local draft.',
  ], 'A stash saves edits, a tag identifies a version, and a release packages information for users.', [
    frame('Park unfinished work', 'The draft goes into the local stash while Ada checks the release commit.',
      ['desk', 'drawer'], ['Stashed', '—', '—'], {
        edges: [edge('desk', 'drawer', 'Park draft')], items: [cargo('desk', 'drawer', 'Draft edits')],
        lines: ['$ git stash push -u -m "draft notes"'],
      }),
    frame('Publish the version', 'Ada sends the version tag for the tested commit to origin.',
      ['local', 'remote'], ['Stashed', 'On origin', '—'], {
        edges: [edge('local', 'remote', 'Publish tag')], items: [cargo('local', 'remote', 'v1.4.0')],
        lines: ['$ git tag -a v1.4.0 -m "Notes search" HEAD', pushTag],
      }),
    frame('Ship the build', 'The release page explains the changes and offers a downloadable build.',
      ['notes', 'page', 'asset'], ['Stashed', 'On origin', 'Published'], {
        edges: [edge('notes', 'page', 'Release notes'), edge('page', 'asset', 'Download build')],
        badges: badge('page', 'Published'), lines: ['# Publish GitHub release v1.4.0 with notes-app.zip'],
      }),
    frame('Resume the draft', 'Ada restores her unfinished edits locally. The published release stays as it was.',
      ['drawer', 'desk'], ['Restored', 'On origin', 'Published'], {
        edges: [edge('drawer', 'desk', 'Resume draft')], items: [cargo('drawer', 'desk', 'Draft edits')],
        lines: ["$ git stash pop 'stash@{0}'"],
      }),
  ]],
];

export default {
  'stash-tags': {
    subtitle: 'Pause a draft, mark a tested commit, and publish a notes-app release.',
    minutes: 24,
    nodes,
    legend: LEGEND,
    metrics: [
      { id: 'work', label: 'Working tree', icon: 'folder' },
      { id: 'tag', label: 'Version tag', icon: 'layers' },
      { id: 'release', label: 'Release', icon: 'list' },
    ],
    learn: steps.slice(1, -1).map(([short], index) => ({ text: short, at: index + 1 })),
    steps: steps.map(([short, title, body, text, frames], index) => ({
      short, title, body, callout: { type: 'key', text },
      tag: index === 0 ? 'setup' : index === steps.length - 1 ? 'recap' : 'technique',
      ...frames[0],
      reveal: frames.slice(1).map((beat, i) => ({ ...beat, after: (i + 1) * 2500 })),
    })),
  },
};
