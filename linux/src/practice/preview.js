import { LESSONS } from '../course.js';
import { store, progress } from '../store.js';
import { data, legacy } from './data.js';
import { loadTopicLabDetails } from './topic-lab-details.js';
import { practiceRows } from './journey.js';

const origin = 'http://' + location.hostname + ':3000';
const guides = legacy.loadTheoryGuides();
let latest = 0;
let selected;
// A second device cannot send a BroadcastChannel message. Refresh visible
// previews periodically, serializing refreshes so slower reads cannot win.
let refreshing = false;
let queued = false;
async function refresh() {
  if (document.hidden) return;
  if (refreshing) { queued = true; return; }
  refreshing = true;
  try {
    await globalThis.campusStorage.refresh();
    await update(selected);
  } finally {
    refreshing = false;
    if (queued) { queued = false; void refresh(); }
  }
}
if ('BroadcastChannel' in window) {
  const channel = new BroadcastChannel('campus-practice');
  let timer;
  channel.onmessage = () => {
    clearTimeout(timer);
    timer = setTimeout(refresh, 300);
  };
}
document.addEventListener('visibilitychange', refresh);
setInterval(refresh, 30000);
async function update(id) {
  selected = id;
  const request = ++latest;
  const lesson = LESSONS.find(item => item.id === id) ?? LESSONS[0];
  try {
    const details = await loadTopicLabDetails(lesson.id);
    const context = { store, learnProgress:progress, data, legacy, guides:await guides, labDetails:new Map([[lesson.id,details]]) };
    const { groups } = practiceRows(lesson, context);
    if (request === latest) parent.postMessage({
      type:'linux-preview', id:lesson.id,
      lessons:LESSONS.map(({id,title})=>({id,title})),
      groups:groups.map(({key,title,note,rows,activity})=>({key,title,note,rows,done:activity.done})),
    }, origin);
  } catch (error) {
    console.error(error);
    parent.postMessage({type:'linux-error'},origin);
  }
}
window.addEventListener('message',event=>{
  if (event.origin !== origin || event.source !== parent || event.data?.type !== 'linux-select') return;
  update(event.data.id);
});
update(new URLSearchParams(location.search).get('section'));
