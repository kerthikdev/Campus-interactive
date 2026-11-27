import type {AssistantSyllabusTrack} from '../../lib/learningChatGPT';
import React,{useEffect,useRef,useState} from 'react';
import {MessageCircle,Send,Square,Settings2,X,Plus,History,Pencil,Trash2} from 'lucide-react';
import {Button} from '../ui/Button';
import {useAuth} from '../../context/AuthContext';
import {codexMessage,syllabusCodexMessage,visibleCodexPrompt} from '../../lib/learningChatGPT';
import {ChatMarkdown} from './ChatMarkdown';
type Account={type:string;email:string;planType:string};
type Entry={id:string;role:'user'|'assistant'|'activity';text:string};
type Approval={approvalId:string;kind:string;command:string;cwd:string;reason:string;grantRoot:string;changes:{path:string;diff:string}[]};
type Status={workspace:string;account:Account|null;threadId:string|null;turnId:string|null};
const companionUrl='http://127.0.0.1:8766';
type CodexPanelProps={course:string;module:string;lesson:string;close:()=>void;syllabus?:AssistantSyllabusTrack[];suggestions?:{label:string;text:string}[];trainer?:boolean;onUseResponse?:(text:string)=>void;composerId?:string;responseActionLabel?:string;externalRequest?:{id:string;text:string};onGenerationState?:(running:boolean)=>void;draftOnly?:boolean};
export function LearningCodexPanel(props:CodexPanelProps){
 const {user}=useAuth();
 return <AccountCodexPanel key={user?.id||'signed-out'} {...props}/>;
}
function AccountCodexPanel({course,module,lesson,close,syllabus=[],suggestions=[],trainer=false,onUseResponse,externalRequest,onGenerationState,draftOnly=false,responseActionLabel='Insert into selected field',composerId='codex-message'}:CodexPanelProps){
 const {user}=useAuth(),uid=user?.id||'';
 const [pairing,setPairing]=useState(''),[connected,setConnected]=useState(false),[status,setStatus]=useState<Status|null>(null),[setup,setSetup]=useState(true);
 const [question,setQuestion]=useState(''),[entries,setEntries]=useState<Entry[]>([]),[approvals,setApprovals]=useState<Approval[]>([]),[error,setError]=useState('');
 const [busy,setBusy]=useState(false),[running,setRunning]=useState(false),[editing,setEditing]=useState(false),[model,setModel]=useState('');
 const [models,setModels]=useState<{id:string;model:string;name:string;isDefault:boolean}[]>([]),[login,setLogin]=useState<{verificationUrl:string;userCode:string}|null>(null);
 const token=useRef(''),cursor=useRef(0),alive=useRef(true),polling=useRef(false),history=useRef<HTMLDivElement>(null);
 const [includeLesson,setIncludeLesson]=useState(false);
 const [showHistory,setShowHistory]=useState(false),[chats,setChats]=useState<{id:string;title:string;updatedAt:string}[]>([]);
 const [editingMessage,setEditingMessage]=useState<string|null>(null),[editedText,setEditedText]=useState('');
 const [deleteChat,setDeleteChat]=useState<string|null>(null);
 const [trackId,setTrackId]=useState(''),[moduleId,setModuleId]=useState(''),[lessonId,setLessonId]=useState('');
 const selectedTrack=syllabus.find(item=>item.id===trackId),selectedModule=selectedTrack?.modules.find(item=>item.id===moduleId),selectedLesson=selectedModule?.lessons.find(item=>item.id===lessonId);
 const storageKey='campus_codex_pair_'+uid;
 const request=async(action:string,extra:Record<string,unknown>={},credential=token.current)=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),50000);
  try{
   const response=await fetch(companionUrl+'/action',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+credential,'X-Campus-Account':uid},body:JSON.stringify({action,...extra})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||'The companion request failed.');return data;
  }catch(e){if(e instanceof TypeError)throw new Error('Start the local companion on this computer, then connect again. Your browser may ask permission for local-network access.');throw e;}finally{clearTimeout(timer);}
 };
 const refresh=async()=>{const result=await request('status');if(!alive.current)return;setStatus(result);setRunning(Boolean(result.turnId));if(result.account){setLogin(null);setSetup(false);const data=await request('models');if(alive.current)setModels(data.models||[]);}};
 const connect=async(credential=pairing.trim())=>{
  if(!uid||!credential)return;setBusy(true);setError('');
  try{const result=await request('status',{},credential);if(!alive.current)return;token.current=credential;setStatus(result);setModel(result.model||'');setEditing(Boolean(result.editing));setConnected(true);setRunning(Boolean(result.turnId));setSetup(!result.account);setPairing('');try{sessionStorage.setItem(storageKey,credential);}catch{}
   const data=await request('models');if(alive.current)setModels(data.models||[]);if(result.threadId){const saved=await request('snapshot');if(alive.current){setEntries(saved.entries);cursor.current=saved.cursor;}}
  }catch(e){if(alive.current)setError((e as Error).message);}finally{if(alive.current)setBusy(false);}
 };
 useEffect(()=>{alive.current=true;try{const saved=sessionStorage.getItem(storageKey);if(saved)void connect(saved);}catch{}return()=>{alive.current=false;};},[uid]);
 useEffect(()=>{if(history.current)history.current.scrollTop=history.current.scrollHeight;},[entries,approvals]);
 useEffect(()=>{
  if(!connected)return;let canceled=false;
  const poll=async()=>{
   if(polling.current)return;polling.current=true;
   try{
    const data=await request('events',{after:cursor.current});if(canceled)return;cursor.current=data.cursor;setRunning(Boolean(data.turnId));
    if(data.gap){const saved=await request('snapshot');if(!canceled){setEntries(saved.entries);cursor.current=saved.cursor;}return;}
    for(const event of data.events){
     if(event.type==='delta'||event.type==='answer')setEntries(previous=>{const id='assistant-'+event.itemId,index=previous.findIndex(item=>item.id===id),old=index>=0?previous[index].text:'';const next={id,role:'assistant' as const,text:(event.type==='answer'?event.text:old+event.text).slice(0,50000)};return index>=0?previous.map((item,i)=>i===index?next:item):[...previous,next];});
     if(event.type==='activity')setEntries(previous=>[...previous,{id:'activity-'+event.id,role:'activity',text:event.text}]);
     if(event.type==='approval')setApprovals(previous=>[...previous,event]);
     if(event.type==='approvalResolved')setApprovals(previous=>previous.filter(item=>item.approvalId!==event.approvalId));
     if(event.type==='turnCompleted'){setRunning(false);setApprovals([]);if(event.error)setError(event.error);}
     if(event.type==='notice')setError(event.text);
     if(event.type==='loginCompleted'){if(event.success)await refresh();else setError(event.error);}
    }
   }catch(e){if(!canceled){setError((e as Error).message);setConnected(false);setSetup(true);}}finally{polling.current=false;}
  };
  void poll();const timer=setInterval(()=>void poll(),750);return()=>{canceled=true;clearInterval(timer);};
 },[connected,uid]);
 const action=async(name:string,extra:Record<string,unknown>={})=>{
  if(busy)return;if(draftOnly&&name==='editMessage'&&editing){setError('Start a new read-only chat before editing a teaching prompt.');return;}if(draftOnly&&name==='approval'&&extra.decision==='accept'){setError('Teaching drafts cannot execute commands or edit files.');return;}setBusy(true);setError('');
  try{
   const data=await request(name,extra);if(!alive.current)return;
   if(name==='history'){setChats(data.chats);setShowHistory(true);}
   if(name==='editMessage'){setEntries(data.entries);cursor.current=data.cursor;setEditingMessage(null);setEditedText('');setRunning(true);setStatus(value=>value?{...value,threadId:data.threadId}:value);}
   if(name==='deleteChat'){setChats(previous=>previous.filter(chat=>chat.id!==data.threadId));setDeleteChat(null);if(!data.activeThreadId){setEntries([]);setApprovals([]);setQuestion('');setEditingMessage(null);setStatus(value=>value?{...value,threadId:null}:value);cursor.current=data.cursor;}}
   if(name==='openChat'){setEntries(data.entries);setModel(data.model||'');setEditing(Boolean(data.editing));setStatus(value=>value?{...value,threadId:data.threadId}:value);cursor.current=data.cursor;setShowHistory(false);setIncludeLesson(false);}
   if(name==='login'){
    if(data.type!=='chatgptDeviceCode'||data.verificationUrl!=='https://auth.openai.com/codex/device')throw new Error('This Codex version returned an unsupported sign-in flow. Update the Codex CLI.');
    setLogin({verificationUrl:data.verificationUrl,userCode:data.userCode});
   }
   if(name==='logout'){setLogin(null);setEntries([]);setApprovals([]);setChats([]);setShowHistory(false);setQuestion('');setIncludeLesson(false);cursor.current=0;await refresh();setSetup(true);}
   if(name==='newChat'){setEditingMessage(null);setEditedText('');setIncludeLesson(false);setEntries([]);setApprovals([]);cursor.current=0;setStatus(value=>value?{...value,threadId:null}:value);}
   if(name==='stop')setApprovals([]);
   if(name==='approval')setApprovals(previous=>previous.filter(item=>item.approvalId!==extra.approvalId));
  }catch(e){if(alive.current)setError((e as Error).message);}finally{if(alive.current)setBusy(false);}
 };
 const sendText=async(message:string,general=false)=>{
  if(busy||running||!status?.account||!message.trim())return;
  let text='';try{text=includeLesson&&!general?syllabusCodexMessage(message,selectedTrack,moduleId,lessonId):codexMessage({question:message});}catch(e){setError((e as Error).message);return;}
  setBusy(true);setError('');
  try{if(draftOnly&&editing){await request('newChat');setEntries([]);cursor.current=0;setEditing(false);}
   const data=await request('send',{text,model,editing:draftOnly?false:editing});if(!alive.current)return;setEntries(previous=>[...previous,{id:'user-'+Date.now(),role:'user',text:message}]);setQuestion('');setRunning(true);setStatus(value=>value?{...value,threadId:data.threadId}:value);}
  catch(e){if(alive.current)setError((e as Error).message);}finally{if(alive.current)setBusy(false);}
 };
 const send=async(event:React.FormEvent)=>{event.preventDefault();await sendText(question);};
 const ready=connected&&Boolean(status?.account),showSetup=setup||!ready;
 const externalSent=useRef('');
 useEffect(()=>{if(!externalRequest||externalSent.current===externalRequest.id||!ready||busy||running)return;externalSent.current=externalRequest.id;setIncludeLesson(false);void sendText(externalRequest.text,true);},[externalRequest?.id,ready,busy,running]);
 useEffect(()=>{onGenerationState?.(running);},[running,onGenerationState]);
 return <aside className="learning-chatgpt-panel learning-codex-panel" aria-label="Local Codex assistant" data-learning-chatgpt data-codex-connected={ready}>
  <header><div><MessageCircle size={17}/><span><strong>Codex</strong><small>{ready?(running?'Working…':draftOnly?'Connected · Teaching drafts':editing?'Connected · Workspace edits':'Connected · Read only'):'Your local coding assistant'}</small></span></div><div>
   {ready&&<button type="button" className="learning-codex-logout" disabled={busy||running} title={running?'Stop Codex before logging out':'Log out of Codex'} onClick={()=>void action('logout')}>Log out</button>}
   {ready&&<button className="icon-button" aria-label="Saved conversations" title="Saved conversations" disabled={busy||running} onClick={()=>void action('history')}><History size={17}/></button>}
   {ready&&<button className="icon-button" aria-label="New Codex chat" title="New chat" disabled={busy||running} onClick={()=>void action('newChat')}><Plus size={17}/></button>}
   <button className="icon-button" aria-label="Codex connection settings" aria-expanded={showSetup} onClick={()=>setSetup(v=>!v)}><Settings2 size={17}/></button><button className="icon-button" aria-label="Hide Codex panel" onClick={close}><X size={17}/></button></div></header>
  <div className="learning-codex-workspace">
   {showHistory&&<section className="learning-codex-saved"><div><strong>Saved conversations</strong><button type="button" aria-label="Close saved conversations" onClick={()=>setShowHistory(false)}><X size={15}/></button></div><small>Saved on this computer for your Campus account.</small>{chats.length?chats.map(chat=><article key={chat.id} className="learning-codex-saved-row"><div><button type="button" disabled={busy||running} className="learning-codex-open-saved" onClick={()=>void action('openChat',{threadId:chat.id})}><strong>{chat.title}</strong><small>{new Date(chat.updatedAt).toLocaleString()}</small></button><button type="button" className="learning-codex-delete-chat" aria-label={'Delete conversation '+chat.title} title="Delete conversation" disabled={busy||running} onClick={()=>setDeleteChat(chat.id)}><Trash2 size={14}/></button></div>{deleteChat===chat.id&&<div className="learning-codex-delete-confirm"><p>Delete this saved chat? Campus will remove its saved transcript and archive the underlying Codex thread. Code files are unaffected.</p><button type="button" disabled={busy||running} onClick={()=>void action('deleteChat',{threadId:chat.id})}>Delete chat</button><button type="button" disabled={busy} onClick={()=>setDeleteChat(null)}>Cancel</button></div>}</article>):<p>No saved conversations yet.</p>}</section>}

   {showSetup&&<div className="learning-codex-settings" aria-label="Codex settings">
    {!connected&&<section className="learning-chatgpt-connect"><h3>Connect local Codex</h3><p>Run this command from the Campus repository on your own computer:</p><pre className="learning-codex-command">npm run codex:companion</pre><small>Requires the Codex CLI. Keep the companion running.</small><a href={companionUrl+'/'} target="_blank" rel="noreferrer">Open local pairing page ↗</a>
     <form onSubmit={e=>{e.preventDefault();void connect();}}><label className="mp-field"><span>Pairing code</span><input type="password" autoComplete="off" value={pairing} maxLength={128} onChange={e=>setPairing(e.target.value)} placeholder="Copy from the local pairing page"/></label><Button className="mt-3" type="submit" disabled={busy||!uid||!pairing.trim()}>Connect companion</Button></form><small>Keep the pairing code private. Codex runs on this computer with its own account sign-in.</small>
    </section>}
    {connected&&<section className="learning-chatgpt-context"><strong>{status?.account?'Signed in to Codex':'Companion connected · sign-in needed'}</strong>{status?.account&&<small>{status.account.email} {status.account.planType?'· '+status.account.planType:''}</small>}<small>Codebase: {status?.workspace}</small>
     {!status?.account?<><Button disabled={busy} onClick={()=>void action('login')}>Sign in with ChatGPT</Button>{login&&<div><p>Enter this code on OpenAI:</p><strong>{login.userCode}</strong><p><a href={login.verificationUrl} target="_blank" rel="noreferrer">Authorize your account ↗</a></p><Button variant="outline" size="sm" disabled={busy} onClick={()=>void refresh().catch(e=>setError(e.message))}>Check sign-in</Button></div>}</>:<button type="button" disabled={busy||running} className="mp-inline-link" onClick={()=>void action('logout')}>Sign out of local Codex</button>}
    </section>}
    {ready&&<><label className="mp-field"><span>Codex model</span><select value={model} onChange={e=>setModel(e.target.value)} disabled={busy||running}><option value="">Codex default</option>{models.map(item=><option key={item.id} value={item.model}>{item.name}{item.isDefault?' · Default':''}</option>)}</select></label>{!draftOnly&&<label className="learning-codex-edit"><input type="checkbox" checked={editing} disabled={busy||running||Boolean(status?.threadId)} onChange={e=>setEditing(e.target.checked)}/>Allow edits within this codebase</label>}<small className="learning-chatgpt-caption">Change models below the message box. Start a new chat to change permissions. Codex uses your local codebase; the separate SSH terminal is not attached.</small><Button variant="outline" size="sm" onClick={()=>setSetup(false)}>Back to chat</Button></>}
   </div>}
   <div ref={history} className="learning-codex-history" role="log" aria-live="polite" aria-label="Codex conversation">
    {!entries.length&&ready&&<div className="learning-codex-empty"><MessageCircle size={24}/><h3>{trainer?'What should your learners build?':'What are we building?'}</h3><p>{trainer?'Discuss an assignment, task, project or review rubric.':'Ask about your code, explore an idea, or practise this lesson.'}</p>{!trainer&&<div><button type="button" disabled={busy||running} onClick={()=>setQuestion('Explain the structure of this codebase and where I should start.')}>Explore my codebase</button><button type="button" disabled={busy||running} onClick={()=>{setIncludeLesson(true);setQuestion('Give me a small practice task for this lesson in my local project.');}}>Practise this lesson</button></div>}</div>}
    {entries.map(entry=><article className={'learning-chat-message learning-chat-'+entry.role} key={entry.id}><strong>{entry.role==='user'?'You':entry.role==='assistant'?'Codex':'Activity'}</strong>{editingMessage===entry.id?<form className="learning-codex-edit-message" onSubmit={event=>{event.preventDefault();void action('editMessage',{userIndex:entries.filter(item=>item.role==='user').findIndex(item=>item.id===entry.id),text:editedText,model});}}><label className="sr-only" htmlFor={composerId+'-edit'}>Edit your message</label><textarea id={composerId+'-edit'} rows={4} maxLength={10000} value={editedText} onChange={event=>setEditedText(event.target.value)} disabled={busy}/><small>Creates a new conversation from this point. Your original chat stays saved. Earlier context is carried over as text; code changes are not undone.</small><div><Button type="submit" size="sm" disabled={busy||running||!editedText.trim()}>Save &amp; send</Button><Button type="button" variant="outline" size="sm" disabled={busy} onClick={()=>setEditingMessage(null)}>Cancel</Button></div></form>:<><div>{entry.role==='assistant'?<ChatMarkdown content={entry.text}/>:entry.role==='user'?visibleCodexPrompt(entry.text):entry.text}</div>{entry.role==='assistant'&&onUseResponse&&<button type="button" className="learning-codex-edit-prompt" disabled={busy||running} onClick={()=>onUseResponse(entry.text)}>{responseActionLabel}</button>}{entry.role==='user'&&<button type="button" className="learning-codex-edit-prompt" aria-label="Edit message" disabled={busy||running} onClick={()=>{setEditingMessage(entry.id);setEditedText(visibleCodexPrompt(entry.text));}}><Pencil size={12}/>Edit</button>}</>}</article>)}
    {approvals.map(item=><section key={item.approvalId} className="learning-chatgpt-connect"><h3>Review: {item.kind}</h3><p>{item.reason}</p><small>Folder: {item.cwd}</small>{item.grantRoot&&<strong>Requested write access: {item.grantRoot}</strong>}{item.changes?.map((change,index)=><details key={index}><summary>{change.path}</summary><pre className="learning-codex-command">{change.diff}</pre></details>)}{item.command&&<pre className="learning-codex-command">{item.command}</pre>}<div className="flex gap-2"><Button disabled={busy} onClick={()=>void action('approval',{approvalId:item.approvalId,decision:'accept'})}>Allow once</Button><Button variant="outline" disabled={busy} onClick={()=>void action('approval',{approvalId:item.approvalId,decision:'decline'})}>Deny</Button></div></section>)}
    {running&&<p role="status" className="learning-codex-working">Codex is working…</p>}
   </div>
   <footer className="learning-codex-footer">
    {error&&<p role="alert" className="work-error">{error}</p>}
    <div className="trainer-chat-suggestions">{suggestions.map(item=><button type="button" key={item.label} disabled={busy||running} onClick={()=>setQuestion(item.text)}>{item.label}</button>)}</div>
    {!trainer&&<><div className="learning-codex-modes" role="group" aria-label="Conversation mode"><button type="button" aria-pressed={!includeLesson} disabled={busy||running} onClick={()=>setIncludeLesson(false)}>General</button><button type="button" aria-pressed={includeLesson} disabled={busy||running} onClick={()=>{setIncludeLesson(true);if(!trackId){const track=syllabus.find(item=>item.title===course)||syllabus[0];if(track){setTrackId(track.id);const section=track.modules.find(item=>item.lessons.some(value=>value.title===lesson))||track.modules[0];setModuleId(section?.id||'');setLessonId(section?.lessons.find(item=>item.title===lesson)?.id||section?.lessons[0]?.id||'');}}}}>Syllabus-based</button></div>
    {includeLesson&&<div className="learning-codex-syllabus"><label>Track<select aria-label="Syllabus track" disabled={busy||running} value={trackId} onChange={event=>{setTrackId(event.target.value);setModuleId('');setLessonId('');}}><option value="">Choose track</option>{syllabus.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>Module<select aria-label="Syllabus module" disabled={busy||running||!selectedTrack} value={moduleId} onChange={event=>{setModuleId(event.target.value);setLessonId('');}}><option value="">Choose module</option>{selectedTrack?.modules.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>Content<select aria-label="Syllabus content" disabled={busy||running||!selectedModule} value={lessonId} onChange={event=>setLessonId(event.target.value)}><option value="">Choose lesson</option>{selectedModule?.lessons.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label>{selectedLesson&&<details><summary>Review content sent with your question</summary><pre>{selectedLesson.content.slice(0,5000)}</pre><small>Up to 5,000 characters are shared when you send. Existing chat history remains in context.</small></details>}{!syllabus.length&&<small>No syllabus content is available in this view.</small>}</div>}</>}

    <form className="learning-codex-composer" onSubmit={e=>void send(e)}><label className="sr-only" htmlFor={composerId}>Ask Codex</label><textarea id={composerId} rows={3} maxLength={10000} value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send(e);}}} placeholder={ready?(trainer?'Ask for help designing or reviewing learner work…':'Ask Codex anything about your code…'):'Connect Codex to start chatting…'} disabled={busy||running}/><div><div className="learning-codex-model-control"><select aria-label="Choose Codex model" value={model} disabled={busy||running} onChange={e=>setModel(e.target.value)}><option value="">Codex default</option>{models.map(item=><option key={item.id} value={item.model}>{item.name}</option>)}</select><small>{draftOnly?'Teaching drafts only':editing?'Workspace edits':'Read only'}</small></div>{running?<button type="button" className="learning-codex-send" disabled={busy} aria-label="Stop Codex" title="Stop Codex" onClick={()=>void action('stop')}><Square size={14}/></button>:<button type="submit" className="learning-codex-send" aria-label="Send to Codex" title="Send to Codex · Enter" disabled={busy||!ready||!question.trim()}><Send size={16}/></button>}</div></form>
   </footer>
  </div>
 </aside>;
}
