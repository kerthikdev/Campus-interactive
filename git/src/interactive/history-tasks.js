import { breakingPhoto, historyDemo, previewSearch, readmePhoto } from '../sim/history.js';

const check = (question, options, answer = 0) => ({question,options,answer});
const start = () => ({...historyDemo(), opened:{}, clues:[], selected:0, picks:[0,7], filters:[], commands:[]});
const find = (state,id) => state.commits.find(photo=>photo.hash===id);

export const historyTasks = [
  { kind:'history-time', hint:'Move through the photos. Mark the first one where search stops finding matches.',
    goal:s=>s.clues.includes('photo'), success:'You found the first broken photo.',
    check:check('Why is history useful when something breaks?', ['It shows when the problem began.', 'It fixes the bug automatically.']) },
  { kind:'history-log', hint:'Find two photos that touched search.js after Friday. Turn on both filters, then run the log.',
    goal:s=>s.matches?.length===2 && s.matches.every(photo=>photo.author==='Sam'&&photo.changed.includes('search.js')) && s.filteredSearch,
    success:'Two search photos match. The side track rejoins at the merge.',
    check:check('Which photo is on the side track?', ['Ada’s merge photo.', 'Sam’s Add search box photo.'],1) },
  { kind:'history-show', hint:'Open a photo by its ID, HEAD~2, and HEAD^. Then open the broken file and select the missed line.',
    goal:s=>s.opened.hash && s.opened['HEAD~2'] && s.opened['HEAD^'] && s.clues.includes('line'),
    success:'You found the call that still looks for q.',
    check:check('What does HEAD~2 mean?', ['Follow the first parent twice.', 'Open the second file.']) },
  { kind:'history-compare', hint:'Move A and B until you isolate the breaking photo and its parent.',
    goal:s=>s.comparison?.a.hash===breakingPhoto.parent && s.comparison?.b.hash===breakingPhoto.hash,
    success:'You isolated one step in the search history.',
    check:check('What does an empty diff mean?', ['The compared file contents match.', 'There are no commits in the album.']) },
  { kind:'history-blame', hint:'Run blame on lines 10–14. Open the sticker for line 12, then choose what to do.',
    goal:s=>s.clues.includes('person'), success:'Read the photo first, then ask Sam about the change.',
    check:check('Did Sam necessarily write the whole function?', ['Yes, blame shows the original author.', 'No, it shows who last changed that line.'],1) },
  { kind:'history-case', hint:'The README install command has a typo. Use history to find the photo and its author.',
    goal:s=>s.clues.includes('readme'), success:'Case closed. The README photo records the typo and its author.',
    check:check('What should you do next?', ['Review the bad photo and choose a safe fix.', 'Erase the entire album.']) },
].map(task=>({...task,start}));

const escape = value => String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const button = (action,text,pressed) => `<button type="button" class="btn btn--sm" data-action="${action}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${escape(text)}</button>`;
const rail = (s,label,key,index) => `<label>${label} <input type="range" min="0" max="${s.commits.length-1}" value="${index}" data-history-range="${key}"><output>${escape(s.commits[index].msg)}</output></label>`;
const photoCard = photo => photo ? `<article class="history-photo"><strong>${escape(photo.msg)}</strong><small>${photo.hash} · ${escape(photo.author)} · ${photo.stamp.slice(0,10)}</small></article>` : '';
export const historyActions = {
  graph:'git log --oneline --graph --all', show2:'git show HEAD~2', showParent:'git show HEAD^',
  showId:`git show ${breakingPhoto.hash}`, brokenFile:`git show ${breakingPhoto.hash}:search.js`,
  blameRange:'git blame -L 10,14 search.js', readme:'git blame README.md', readmeLog:'git log --oneline -- README.md',
};

export function historyControls(kind,s,completed=[]) {
  const board = '<ul class="history-case-board" aria-label="Case clues">' + [
    [0,'photo','Photo',breakingPhoto.hash],
    [2,'line','Change','One lookup still reads q'],
    [4,'person','Person','Sam'],
  ].map(([step,key,label,value])=>`<li><strong>${label}</strong><span>${completed[step] || s.clues.includes(key) ? '✓ '+value : 'Open clue'}</span></li>`).join('') + '</ul>';
  const summary = kind === 'history-case' && s.clues.includes('readme')
    ? '<ul class="history-case-board" aria-label="Skills completed">' + ['Filter the log','Open a photo','Compare versions','Trace a line']
      .map((label,i)=>`<li>${completed[i+1]?'✓ ':''}${label}<span>${completed[i+1]?'Completed':'Still to try'}</span></li>`).join('') + '</ul>'
    : '';
  return board + historyTools(kind,s) + summary;
}

function historyTools(kind,s) {
  const count = s.commands.length;
  switch (kind) {
    case 'history-time': {
      const photo = s.commits[s.selected];
      return rail(s,'History position','selected',s.selected)+photoCard(photo)+
        `<p role="status">${previewSearch(photo)}</p>`+button('mark-photo','Mark this photo');
    }
    case 'history-log': return [
      ['search','search.js only'],['since','After Friday'],['sam','Sam only']
    ].map(([key,label])=>`<button type="button" class="btn btn--sm" data-action="filter-${key}" aria-pressed="${s.filters.includes(key)}">${label}</button>`).join('')+
      button('run-filters','Run filtered log')+button('graph','Show full graph')+
      '<small>Real Git can open a pager. Press q to quit.</small>';
    case 'history-show': return button('showId','Open by photo ID')+button('show2','Open HEAD~2')+button('showParent','Open HEAD^')+button('brokenFile','Open search.js at the broken photo')+
      photoCard(s.photo)+(s.openFile ? `<ol class="history-code" tabindex="0" aria-label="Saved search.js lines">${s.openFile.split('\n').map((text,i)=>`<li>${button('line-'+(i+1),text || '(blank line)')}</li>`).join('')}</ol>`:'');
    case 'history-compare': return rail(s,'Photo A','a',s.picks[0])+rail(s,'Photo B','b',s.picks[1])+button('compare-picks','Compare A and B')+
      (s.comparison ? `<div class="history-light-table">${photoCard(s.comparison.a)}${photoCard(s.comparison.b)}</div>`:'');
    case 'history-blame': return button('blameRange','Blame lines 10–14')+
      (s.rows ? `<ol class="history-code" tabindex="0" aria-label="Line attribution">${s.rows.map(row=>`<li value="${row.line}">${row.photo ? button('sticker-'+row.line,`${row.line} · ${row.photo.author} · ${row.photo.hash} · ${row.photo.stamp.slice(0,10)}`) : ''}<code>${escape(row.text)}</code></li>`).join('')}</ol>`:'')+
      photoCard(s.photo)+(s.sticker===12 ? button('ask-ada','Ask Ada')+button('ask-sam','Ask Sam')+button('read-first','Read the photo first, then ask Sam'):'');
    case 'history-case': return button('readmeLog','Read README history')+button('readme','Blame README.md')+
      (s.readmeEvidence ? `<fieldset><legend>Which photo introduced the typo?</legend>${s.commits.filter(photo=>photo.changed.includes('README.md')).map(photo=>button('case-'+photo.hash,photo.msg,s.caseId===photo.hash)).join('')}</fieldset>
       <fieldset><legend>Who made that change?</legend>${button('person-ada','Ada Lovelace',s.caseAuthor==='ada')}${button('person-sam','Sam',s.caseAuthor==='sam')}${button('close-case','Close the case')}</fieldset>`:'')+
      (s.clues.includes('readme') ? `<p>${count} history command${count===1?'':'s'} used. Photo and author verified.</p>`:'');
    default:return '';
  }
}

export function historyRun(s,command,result) {
  if (!result.ok) return s;
  const e = result.evidence ?? {};
  const rev = e.rev;
  const key = rev && (/^[a-f0-9]{4,40}$/.test(rev) ? 'hash' : rev);
  return {...s, commands:[...s.commands,command],
    ...(e.matches ? {matches:e.matches,filteredSearch:command.includes('--since=') && command.endsWith('-- search.js')} : {}),
    ...(e.photo ? {photo:e.photo,opened:{...s.opened,[key]:true},openFile:e.file==='search.js'&&e.photo.hash===breakingPhoto.hash ? e.photo.snapshot['search.js'].trimEnd():null} : {}),
    ...(e.a ? {comparison:{a:e.a,b:e.b}} : {}),
    ...(e.rows ? {rows:e.rows,file:e.file,readmeEvidence:s.readmeEvidence || e.file==='README.md'} : {}),
    ...(e.matches?.some(photo=>photo.hash===readmePhoto.hash)&&command.endsWith('-- README.md') ? {readmeEvidence:true}:{}),
  };
}

export function historyAction(s, action) {
  const reply = (state,text,command) => ({state,text,command});
  const clue = name => [...new Set([...s.clues,name])];
  if (Object.hasOwn(historyActions,action)) return reply(s,'',historyActions[action]);
  if (action.startsWith('filter-')) {
    const key = action.slice(7);
    return reply({...s,filters:s.filters.includes(key)?s.filters.filter(item=>item!==key):[...s.filters,key]},'Choose filters, then run the log.');
  }
  if (action==='run-filters') return reply(s,'','git log --oneline'+(s.filters.includes('sam')?' --author=Sam':'')+
    (s.filters.includes('since')?' --since=2026-12-05':'')+(s.filters.includes('search')?' -- search.js':''));
  if (action==='compare-picks') return reply(s,'',`git diff ${s.commits[s.picks[0]].hash}..${s.commits[s.picks[1]].hash} -- search.js`);
  if (action==='mark-photo') return s.commits[s.selected].hash===breakingPhoto.hash ? reply({...s,clues:clue('photo')},'Breaking photo pinned.')
    : reply(s,'Find the first photo where search returns no matches.');
  if (action.startsWith('line-')) return s.openFile && action==='line-6' ? reply({...s,clues:clue('line')},'The first lookup still asks for q.') : reply(s,'Look for the lookup that still uses the old name.');
  if (action.startsWith('sticker-')) {
    const row = s.rows?.find(row=>row.line===Number(action.slice(8)));
    if (row?.photo) return reply({...s,sticker:s.file==='search.js'?row.line:null},'',`git show ${row.photo.hash}`);
  }
  if (action==='read-first' && s.sticker===12 && s.photo?.hash===breakingPhoto.hash) return reply({...s,clues:clue('person')},'Clue pinned. Sam last changed line 12.');
  if (action.startsWith('ask-')) return reply(s,'Read the photo first to understand why the line changed.');
  if (action.startsWith('case-')) return reply({...s,caseId:action.slice(5)},find(s,action.slice(5))?.msg??'');
  if (action.startsWith('person-')) return reply({...s,caseAuthor:action.slice(7)},'Person selected.');
  if (action==='close-case') return s.readmeEvidence&&s.caseId===readmePhoto.hash&&s.caseAuthor==='ada'
    ? reply({...s,clues:clue('readme')},'Photo and author pinned.') : reply(s,'Check the README history and try again.');
  return null;
}
