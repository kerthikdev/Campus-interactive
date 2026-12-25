import { photos, graph, fullGraph } from './history-fixture.js';
import { hunks, patchLines } from './patch.js';

const headPhoto = photos.at(-1);
export const breakingPhoto = photos.find(photo => photo.msg === 'Rename query param');
export const readmePhoto = photos.find(photo => photo.msg === 'Update setup instructions');
const refs = new Map([['main', headPhoto.hash], ['search', breakingPhoto.hash]]);

export function historyDemo() {
  return {
    historyEnabled: true, repoExists: true, directory:'notes-app', commits: structuredClone(photos),
    head: headPhoto.hash, files: Object.fromEntries(Object.entries(headPhoto.snapshot).map(([name, content]) => [name,{content,tracked:true}])),
    staged:new Set(),index:{},config:{system:{},global:{},local:{}},remotes:{},edits:0,mistakes:0,
  };
}

export function revision(state, name = 'HEAD') {
  const match = /^(.+?)(?:(~|\^)(\d*))?$/.exec(name);
  if (!match) return undefined;
  const [, ref, symbol, count] = match;
  const entry = /^HEAD@\{(\d+)\}$/.exec(ref);
  const id = entry ? state.reflog?.[Number(entry[1])]?.hash
    : ref === 'HEAD' || (state.undoEnabled && ref === 'main') ? state.head : refs.get(ref) ?? ref;
  if (!id) return undefined;
  const objects = state.objects ? Object.values(state.objects) : state.commits;
  const matching = objects.filter(photo => (photo.fullHash ?? photo.hash).startsWith(id));
  if (matching.length !== 1) return undefined;
  let [photo] = matching;
  const byId = hash => objects.find(commit => commit.hash === hash);
  if (symbol === '^') return byId(photo.parents?.[(Number(count || 1)) - 1]);
  if (symbol === '~') for (let i = 0; i < Number(count || 1) && photo; i++) photo = byId(photo.parent);
  return photo;
}

// Follow the actual caller and lookup in the lesson's tiny search example.
export function previewSearch(photo) {
  if (!photo.snapshot['search.js']) return 'Search not added yet';
  const [caller, lookup] = [...photo.snapshot['search.js'].matchAll(/params\.get\("(\w+)"\)/g)].map(match => match[1]);
  if (!lookup || lookup === caller) return 'Search works';
  return 'Search returns no matches';
}

const unknown = name => `fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.`;
const decorate = (photo,state) => photo.hash === state?.head ? ' (HEAD -> main)' : photo.hash === breakingPhoto.hash && !state?.undoEnabled ? ' (search)' : '';
const summary = (photo,state) => photo.hash + decorate(photo,state) + ' ' + photo.msg;
function header(photo,state) {
  return [`commit ${photo.fullHash}${decorate(photo,state)}`, ...(photo.parents.length > 1 ? ['Merge: '+photo.parents.join(' ')] : []),
    `Author: ${photo.author} <${photo.email}>`, 'Date:   '+photo.date, '', '    '+photo.msg, ''];
}

function differences(a, b, filenames, flags) {
  const names = [...new Set([...Object.keys(a),...Object.keys(b)])].sort().filter(name =>
    (!filenames.length || filenames.includes(name)) && a[name] !== b[name]);
  if (flags.includes('--name-only')) return names;
  const changes = names.map(name => [name,hunks(a[name],b[name])]);
  if (flags.includes('--stat')) {
    let added = 0, removed = 0;
    const totals = changes.map(([name, chunks]) => {
      const plus = chunks.reduce((n, chunk) => n + chunk.added.length, 0);
      const minus = chunks.reduce((n, chunk) => n + chunk.removed.length, 0);
      added += plus; removed += minus;
      return ` ${name} | ${plus+minus} ${'+'.repeat(plus)}${'-'.repeat(minus)}`;
    });
    if (names.length) totals.push(` ${names.length} file${names.length===1?'':'s'} changed${added?', '+added+' insertion'+(added===1?'':'s')+'(+)':''}${removed?', '+removed+' deletion'+(removed===1?'':'s')+'(-)':''}`);
    return totals;
  }
  return changes.flatMap(([name, chunks]) => [
    `diff --git a/${name} b/${name}`,
    a[name] === undefined ? '--- /dev/null' : '--- a/'+name,
    b[name] === undefined ? '+++ /dev/null' : '+++ b/'+name,
    ...chunks.flatMap(patchLines),
  ]);
}

const fileLines = text => text ? text.replace(/\n$/, '').split('\n') : [];

function countOccurrences(text, literal) {
  return text.split(literal).length - 1;
}

function matchesPickaxe(photo, commits, filenames, literal, pattern) {
  if (!literal && !pattern) return true;
  if (photo.parents.length > 1) return false;
  const before = commits.find(commit => commit.hash === photo.parent)?.snapshot ?? {};
  return photo.changed.filter(name => !filenames.length || filenames.includes(name)).some(name => {
    const previous = before[name] ?? '';
    const current = photo.snapshot[name] ?? '';
    if (literal && countOccurrences(previous, literal) === countOccurrences(current, literal)) return false;
    return !pattern || hunks(previous, current).some(chunk =>
      [...chunk.added, ...chunk.removed].some(line => pattern.test(line)));
  });
}

function carryOwners(before, after, owners, owner) {
  const attributed = [...owners];
  for (const chunk of hunks(before, after).reverse()) attributed.splice(chunk.start,chunk.removed.length,...chunk.added.map(()=>owner));
  return attributed;
}

export function blameRows(state, file) {
  const chain = [];
  for (let photo = revision(state); photo; photo = state.commits.find(commit => commit.hash === photo.parent)) chain.unshift(photo);
  let before = '', owners = [];
  for (const photo of chain) {
    const source = photo.parents.slice(1).map(id => state.commits.find(commit=>commit.hash===id))
      .find(candidate => candidate?.snapshot[file] && candidate.snapshot[file] === photo.snapshot[file]);
    const content = photo.snapshot[file] ?? '';
    if (source) {
      const ancestry = { ...state, head:source.hash,files:{[file]:{ content }} };
      owners = blameRows(ancestry,file).map(row=>row.photo);
    } else owners = carryOwners(before,content,owners,photo);
    before = content;
  }
  const working = state.files[file]?.content ?? before;
  return fileLines(working).map((text,i)=>({line:i+1,text,photo:carryOwners(before,working,owners,null)[i]}));
}

export function historyCommand(state, verb, args) {
  if (!state.historyEnabled || !['log','show','diff','blame'].includes(verb)) return null;
  const answer = (output, evidence = {}, ok = true) => ({state,output,evidence,ok});
  const split = args.indexOf('--');
  const filenames = split < 0 ? [] : args.slice(split+1);
  const flags = split < 0 ? args : args.slice(0,split);
  if (verb === 'log') {
    const limit = flags.indexOf('-n');
    const author = flags.find(arg=>arg.startsWith('--author='))?.slice(9).toLowerCase();
    const grep = flags.find(arg=>arg.startsWith('--grep='))?.slice(7).toLowerCase();
    const since = flags.find(arg=>arg.startsWith('--since='))?.slice(8);
    const days = /^(\d+) days? ago$/.exec(since ?? '');
    const cutoff = days ? Date.parse(headPhoto.stamp)-Number(days[1])*86400000 : Date.parse(since);
    const pickaxe = flag => {
      const index = flags.findIndex(arg => arg.startsWith(flag));
      if (index < 0) return '';
      return flags[index].slice(2) || flags[index+1] || '';
    };
    const literal = pickaxe('-S');
    const expression = pickaxe('-G');
    let pattern;
    try {
      if (expression) pattern = new RegExp(expression);
    } catch {
      return answer(['fatal: invalid regular expression for -G'], {}, false);
    }
    const ordering = state.undoEnabled ? [...state.commits].reverse().map(photo=>photo.hash) : graph.flatMap(line => /\b[0-9a-f]{7}\b/.exec(line)?.[0] ?? []);
    let matches = ordering.map(id=>state.commits.find(photo=>photo.hash===id)).filter(photo=>photo &&
      (!author || photo.author.toLowerCase().includes(author)) && (!grep || photo.msg.toLowerCase().includes(grep)) &&
      (!Number.isFinite(cutoff) || Date.parse(photo.stamp)>=cutoff) &&
      (!filenames.length || (photo.parents.length<2 && filenames.some(name=>photo.changed.includes(name)))) &&
      matchesPickaxe(photo,state.commits,filenames,literal,pattern));
    if (!flags.includes('--graph')) matches.sort((a,b)=>Date.parse(b.stamp)-Date.parse(a.stamp));
    if (limit >= 0) matches = matches.slice(0,Math.max(0,Number(flags[limit+1])||0));
    if (!state.undoEnabled && flags.includes('--graph') && matches.length===photos.length && !flags.includes('--stat')) {
      return answer(flags.includes('--oneline') ? graph : fullGraph,{matches});
    }
    const result = matches.flatMap(photo=>[
      ...(flags.includes('--oneline') ? [(flags.includes('--graph')?'* ':'')+summary(photo,state)] : header(photo,state)),
      ...(flags.includes('--stat') ? differences(state.commits.find(item=>item.hash===photo.parent)?.snapshot ?? {},photo.snapshot,filenames,['--stat']) : []),
    ]);
    return answer(result,{matches});
  }
  if (verb === 'show') {
    const [rev,file] = (flags.find(arg=>!arg.startsWith('-')) ?? 'HEAD').split(':');
    const photo = revision(state,rev);
    if (!photo) return answer([unknown(rev)],{},false);
    if (file) return photo.snapshot[file] === undefined ? answer([`fatal: path '${file}' does not exist in '${rev}'`],{},false) : answer(fileLines(photo.snapshot[file]),{photo,rev,file});
    const parent = state.objects?.[photo.parent] ?? state.commits.find(item=>item.hash===photo.parent);
    return answer([...header(photo,state),...(photo.body?['    '+photo.body,'']:[]), ...(photo.parents.length>1 && !flags.includes('--stat') ? [] : differences(parent?.snapshot??{},photo.snapshot,filenames,flags))],{photo,rev});
  }
  if (verb === 'diff') {
    const operands = flags.filter(arg=>!arg.startsWith('-'));
    if (!operands.length) return null;
    const [left,right='HEAD'] = operands.length===1 ? operands[0].split('..') : operands;
    const a = revision(state,left || 'HEAD'), b = revision(state,right || 'HEAD');
    if (!a || !b) return answer([unknown(!a?left:right)],{},false);
    return answer(differences(a.snapshot,b.snapshot,filenames,flags),{a,b});
  }
  const range = flags.indexOf('-L');
  const file = flags.at(-1);
  if (!state.files[file]) return answer([`fatal: no such path '${file}' in HEAD`],{},false);
  const rows = blameRows(state,file);
  const [start,end] = range<0 ? [1,rows.length] : (flags[range+1]??'').split(',').map(Number);
  if (!start || !end || start>end || start>rows.length) return answer(['fatal: invalid line range'],{},false);
  const selected = rows.slice(start - 1,end);
  return answer(selected.map(({line,text,photo})=>`${photo?.fullHash.slice(0,8)??'00000000'} (${photo?.author??'Not Committed Yet'} ${photo?.stamp??headPhoto.stamp} ${line}) ${text}`),{rows:selected,file});
}
