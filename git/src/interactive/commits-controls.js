import { diffAnswer, diffRound, messageQuality } from './commits-tasks.js';

const button = (id, label) => `<button type="button" class="btn btn--sm" data-action="${id}">${label}</button>`;
const choices = [['empty', 'No changes'], ['fix', '+ if (!email) return;'], ['draft', '+ // search draft'], ['both', 'Both added lines']];

export function commitsControls(kind, state) {
  switch (kind) {
    case 'compare-commits': return button('big', 'Undo fix in one big commit') + button('small', 'Undo fix in small commits');
    case 'sort': return ['app.js', 'README.md', 'style.css', 'notes.txt', 'todo.txt'].map(name =>
      `<label><span draggable="true" data-sort-file="${name}">${name}</span> <select aria-label="Location of ${name}" data-sort="${name}">${[['','Choose a location'],['??','Untracked'],[' M','Not staged'],['M ','Staged'],['MM','Staged and edited again']].map(([value,label]) =>
        `<option value="${value}"${state.sorted[name] === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>`).join('') + '<div class="git-sort-targets">' + [['??','Untracked'],[' M','Not staged'],['M ','Staged'],['MM','Both']].map(([code,label]) => `<span data-sort-target="${code}">${label}</span>`).join('') + '</div>' + button('status', 'git status');
    case 'patch': return state.patch ? '<small>Simplified prompt. Git offers additional choices.</small>' +
      [['y','Stage chunk'],['n','Skip chunk'],['q','Quit'],['a','Stage remaining'],['d','Skip remaining']].map(([v,l])=>button(v,l)).join('')
      : button('patch', 'git add -p app.js') + button('unstage', 'Unstage app.js');
    case 'caption': return button('editor','git commit') + '<small>The editor offers caption tips. Git accepts any nonempty caption.</small>';
    case 'diff': return state.round >= 3 ? (state.correct >= 2 ? '' : button('retry-diff','Try the comparisons again')) :
      `<span>Round ${state.round + 1} of 3</span>` + [['desk','Predict git diff'],['box','Predict git diff --staged']].map(([key,label]) =>
        `<label>${label} <select data-predict="${key}"><option value="">Choose output</option>${choices.map(([value,text]) =>
          `<option value="${value}"${state.predictions[key] === value ? ' selected' : ''}>${text}</option>`).join('')}</select></label>`).join('') +
      button('diff','git diff') + button('staged-diff','git diff --staged') + button('check-round','Check round');
    case 'ignore': return button('ignore-editor','Edit .gitignore') + button('status','git status') + button('ignored','git status --ignored') +
      button('try-env','git add .env') + button('rule','git check-ignore -v .env') + button('untrack','git rm --cached .env');
    case 'routine': return button('status','git status') + button('staged-diff','git diff --staged') + button('editor','git commit');
    default: return '';
  }
}

export const actionCommands = {
  status: 'git status', patch: 'git add -p app.js', unstage: 'git restore --staged app.js',
  y:'y', n:'n', q:'q', a:'a', d:'d', diff:'git diff', 'staged-diff':'git diff --staged',
  ignored:'git status --ignored', 'try-env':'git add .env', rule:'git check-ignore -v .env', untrack:'git rm --cached .env',
};

export function exerciseAction(kind, state, action) {
  if (kind === 'compare-commits' && ['big','small'].includes(action)) return {
    state: { ...state, trials: [...new Set([...state.trials,action])], comparison: action },
    text: action === 'big' ? 'The login fix and search were bundled. Undoing the photo removes both.' : 'Only the login fix was undone. Search stays.',
  };
  if (kind !== 'diff') return null;
  if (action === 'retry-diff') return { state: { ...diffRound(0), round:0, correct:0, predictions:{}, viewedDiffs:[] }, text:'Start with the first comparison.' };
  if (action !== 'check-round' || state.round >= 3) return null;
  if (Object.keys(state.predictions).length !== 2 || state.viewedDiffs.length !== 2) return { state, text: 'Choose both predictions and run both commands first.' };
  const correct = state.predictions.desk === diffAnswer(state,false) && state.predictions.box === diffAnswer(state,true);
  const round = state.round + 1;
  return { state: { ...(round === 3 ? state : diffRound(round)), round, correct: state.correct + Number(correct), predictions:{}, viewedDiffs:[] },
    text: correct ? 'Both predictions match.' : 'Compare the output on the desk and in the box before the next round.' };
}

export function commitEditor(ignore) {
  return `<form class="git-commit-editor"><label>${ignore ? 'Ignore patterns, one per line' : 'Commit caption'}
    <textarea name="message" rows="3"></textarea></label><p data-caption-tip aria-live="polite"></p>
    <button class="btn btn--sm" type="submit">${ignore ? 'Save ignore rules' : 'Save commit'}</button></form>`;
}
export const captionTip = value => messageQuality(value).tip;
