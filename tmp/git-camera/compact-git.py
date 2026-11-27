from pathlib import Path
p=Path('interactive/cicd/src/lessons/git-for-cicd.js')
s=p.read_text()
a=s.index('const nodes = {')
b=s.index('\nconst overview =',a)
s=s[:a]+"""const nodes = {
  // The first slot switches from the author to the release pipeline after the merge.
  asha: n('client', 'Asha', -310, -140, undefined, { s: 3.2 }),
  ben: n('user', 'Ben', -310, -140),
  pipeline: n('worker', 'Release pipeline', -310, -140),
  local: n('storage', 'Local repo', 0, -140),
  remote: n('storage', 'Remote repo', 310, -140),
  request: n('file', 'PR #42', 310, 140),
  verify: n('worker', 'CI checks', 0, 140),
  main: n('file', 'main', -310, 140),

  // Each strategy occupies the same grid. Only its own commits are drawn.
  base: n('file', 'A', -310, 140, 'main'),
  tip: n('file', 'B', 0, 140, 'main'),
  land: n('file', 'Merge', 310, 140, 'main'),
  shipped: n('server', 'Deploy', 310, -140),
  feature: n('file', 'C', -310, -140, 'fix branch'),
  rebased: n('file', 'C′', 0, -140, 'rebased fix'),
  stale: n('file', 'S', -310, -140, 'old fix'),
  conflict: n('gateway', 'Conflict', 310, -140),
  gfMain: n('file', 'A', 0, -140, 'main'),
  gfMerge: n('file', 'M', 310, -140, 'main'),
  gfFeature: n('file', 'B', -310, -140, 'feature'),
  gfFeatureMerge: n('file', 'E', -310, 140, 'develop'),
  gfRelease: n('file', 'R', 0, 140, 'release'),
  gfBack: n('file', 'F', 310, 140, 'develop'),
  hfMain: n('file', 'M', -310, -140, 'main'),
  gfHotfix: n('file', 'H', 0, 140, 'hotfix'),
  gfFinal: n('file', 'N', 310, -140, 'main'),
  gfHotBack: n('file', 'G', 310, 140, 'develop'),

  prBranch: n('file', 'Fix branch', -310, -140),
  prLocalMain: n('file', 'Local main', -310, -140),
  pull: n('file', 'PR #42', 0, -140),
  reviewer: n('user', 'Ben', 310, -140),
  prChecks: n('worker', 'Required CI', -310, 140),
  mergeGate: n('gateway', 'Branch rule', 0, 140),
  protectedMain: n('storage', 'main', 310, 140),

  rawMessage: n('file', 'Commit text', -310, -140),
  lintMessage: n('gateway', 'Message check', 0, -140),
  impact: n('file', 'Version impact', 310, -140),
  automation: n('worker', 'Release tool', 310, 140),
  notes: n('file', 'Release notes', 0, 140),

  poll: n('monitor', 'Poll timer', -310, -140),
  hookSender: n('storage', 'GitHub', -310, 140),
  receiver: n('gateway', 'Receiver', 0, 140),
  durable: n('db', 'Delivery store', 310, 140),
  job: n('worker', 'CI job', 310, -140),
  commitStatus: n('monitor', 'Commit check', 0, -140),

  mono: n('storage', 'One repo', -310, -140),
  monoRouter: n('gateway', 'Path filters', 0, -140),
  monoWeb: n('worker', 'web build', -310, 140),
  monoApi: n('worker', 'api build', 0, 140),
  monoDocs: n('worker', 'docs build', 310, 140),
  polyLib: n('pkg', 'Shared lib', -310, -140),
  polyTag: n('file', 'Library version', 0, -140),
  polyWeb: n('worker', 'web repo CI', -310, 140),
  polyApi: n('worker', 'api repo CI', 0, 140),
  monoSummary: n('storage', 'One repo', 310, -140),
  monoSummaryCI: n('worker', 'Path-filtered CI', 310, 140),
};

const opening = ['asha', 'local', 'remote', 'request', 'verify', 'main'];
const complete = [...opening.slice(1), 'pipeline'];
const sourceLinks = [
  e('asha', 'local', 'works in'), e('local', 'remote', 'push'), e('remote', 'request', 'propose'),
  e('request', 'verify', 'test'), e('main', 'pipeline', 'webhook'),
];
const mergedLinks = [e('verify', 'main', 'merge')];
""" +s[b:]
s=s.replace("path: ['main', 'hook', 'pipeline']", "path: ['main', 'pipeline']")
s=s.replace("path: ['hook', 'pipeline']", "path: ['main', 'pipeline']")
a=s.index('const gitFlow =')
b=s.index('\nconst branching =',a)
s=s[:a]+"""const gitFlow = ['gfMain', 'gfFeature', 'gfFeatureMerge', 'gfRelease', 'gfMerge', 'gfBack'];
const hotfix = ['hfMain', 'gfHotfix', 'gfFinal', 'gfHotBack'];
const graphLinks = [e('base', 'tip'), e('base', 'feature', 'branch'), e('tip', 'rebased', 'rebase')];
const reviewLinks = [e('tip', 'land'), e('rebased', 'land', 'review'), e('land', 'shipped', 'deploy')];
const gitFlowLinks = [
  e('gfFeature', 'gfFeatureMerge', 'merge'), e('gfFeatureMerge', 'gfRelease', 'stabilize'),
  e('gfMain', 'gfMerge'), e('gfRelease', 'gfMerge', 'release'), e('gfRelease', 'gfBack', 'backmerge'),
];
const hotfixLinks = [
  e('hfMain', 'gfHotfix', 'hotfix'), e('hfMain', 'gfFinal'),
  e('gfHotfix', 'gfFinal', 'merge'), e('gfHotfix', 'gfHotBack', 'backmerge'),
];
""" + s[b:]
s=s.replace("show: [...gitFlow, 'gfHotfix', 'gfFinal', 'gfHotBack'],\n      path: ['gfMerge', 'gfHotfix', 'gfFinal'], extraEdges: gitFlowLinks", "show: hotfix,\n      path: ['hfMain', 'gfHotfix', 'gfFinal'], extraEdges: hotfixLinks")
a=s.index('const categories =')
b=s.index('\nconst conventional =',a)
s=s[:a]+"""const categories = [...messagePath, 'impact'];
const messageLinks = [
  e('rawMessage', 'lintMessage', 'parse'), e('impact', 'automation', 'analyze'), e('automation', 'notes', 'generate'),
];
const impactLink = (type) => [e('lintMessage', 'impact', type)];
""" + s[b:]
for old,node,link in [
  ("[...messagePath, 'patch']", 'patch','fix → patch'),
  ("[...messagePath, 'patch', 'minor']", 'minor','feat → minor'),
  ("[...messagePath, 'patch', 'minor', 'major']", 'major','breaking → major'),
  ("categories", 'noRelease','other → no bump'),
]:
 a=f"show: {old},\n      path: ['lintMessage', '{node}']"
 assert a in s,a
 s=s.replace(a,f"show: categories,\n      path: ['lintMessage', 'impact'], extraEdges: impactLink('{link}')")
s=s.replace("path: ['patch', 'automation'], role:", "path: ['impact', 'automation'], extraEdges: impactLink('fix → patch'), role:")
s=s.replace("path: ['automation', 'notes'], role:", "path: ['automation', 'notes'], extraEdges: impactLink('fix → patch'), role:")
s=s.replace("const consumers = ['polyWeb', 'polyApi', 'polyWebCI', 'polyApiCI'];\nconst polySide = ['polyLib', 'polyTag', ...consumers];", "const consumers = ['polyWeb', 'polyApi'];\nconst polySide = ['polyLib', 'polyTag', ...consumers];")
s=s.replace("e('polyWeb', 'polyWebCI', 'runs'), e('polyApi', 'polyApiCI', 'runs')", "e('monoSummary', 'monoSummaryCI', 'filter')")
s=s.replace("show: [...monoSide, 'polyLib', ...consumers],\n      focus: 'polyLib', role: 'Independent repos', states: { monoDocs: 'dim' },", "show: [...consumers, 'monoSummary', 'monoSummaryCI'],\n      focus: 'polyWeb', role: 'Independent repos',")
s=s.replace("show: [...monoSide, ...polySide],\n      path: ['polyLib', 'polyTag'], role: 'Shared lib v2.3.1', states: { monoDocs: 'dim' },", "show: polySide,\n      path: ['polyLib', 'polyTag'], role: 'Shared lib v2.3.1',")
s=s.replace("show: [...monoSide, ...polySide],\n      path: ['polyTag', 'polyWeb', 'polyWebCI'], role: 'Consumer checked', states: { monoDocs: 'dim' },", "show: [...polySide, 'monoSummary', 'monoSummaryCI'],\n      path: ['polyTag', 'polyWeb'], role: 'Consumer checked',")
p.write_text(s)
