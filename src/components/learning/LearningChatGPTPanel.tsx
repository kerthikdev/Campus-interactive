import React, {useEffect, useRef, useState} from 'react';
import {MessageCircle, Send, Settings2, X} from 'lucide-react';
import {Button} from '../ui/Button';
import {apiFetch} from '../../lib/api';
import {lessonChatPrompt} from '../../lib/learningChatGPT';
import {ChatMarkdown} from './ChatMarkdown';

type ChatMessage = {role:'user'|'assistant';content:string};
type Settings = {configured:boolean;model:string};
async function readResult(response:Response) {
 let data;
 try {data=await response.json();} catch {throw new Error('The chat service is unavailable. Please try again shortly.');}
 if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:'The chat request could not be completed.');
 return data;
}
export function LearningChatGPTPanel({course,module,lesson,close}:{course:string;module:string;lesson:string;close:()=>void}) {
 const [settings,setSettings]=useState<Settings|null>(null),[showSettings,setShowSettings]=useState(false);
 const [models,setModels]=useState<string[]>([]),[suggested,setSuggested]=useState('');
 const [key,setKey]=useState(''),[model,setModel]=useState('gpt-4.1-mini'),[question,setQuestion]=useState(''),[excerpt,setExcerpt]=useState('');
 const [messages,setMessages]=useState<ChatMessage[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
 const pending=useRef<AbortController|null>(null),generation=useRef(0),end=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const controller=new AbortController();
  apiFetch('/api/learning-chat/settings',{signal:controller.signal}).then(readResult).then(data=>{setSettings(data);setModel(data.model||'gpt-4.1-mini');setShowSettings(!data.configured);}).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>{controller.abort();pending.current?.abort();generation.current++;};
 },[]);
 useEffect(()=>{pending.current?.abort();generation.current++;setMessages([]);setExcerpt('');setQuestion('');setError('');setBusy(false);},[course,module,lesson]);
 useEffect(()=>{void end.current?.scrollIntoView({block:'nearest'});},[messages,busy]);
 const changeSettings=async(remove=false)=>{
  if(busy)return;setBusy(true);setError('');const controller=new AbortController();pending.current=controller;
  try {
   const data=await readResult(await apiFetch('/api/learning-chat/settings',{method:remove?'DELETE':'PUT',signal:controller.signal,headers:{'Content-Type':'application/json'},...(!remove?{body:JSON.stringify({apiKey:key.trim(),model:model.trim()})}:{})}));
   setSettings(data);setKey('');setModel(data.model||'gpt-4.1-mini');setShowSettings(!data.configured);if(remove){setMessages([]);setExcerpt('');}
  }catch(e){if(!controller.signal.aborted)setError((e as Error).message);}finally{if(!controller.signal.aborted)setBusy(false);}
 };
 const findModels=async()=>{
  if(busy||key.trim().length<10)return;setBusy(true);setError('');setModels([]);setSuggested('');
  const controller=new AbortController();pending.current=controller;
  try{
   const data=await readResult(await apiFetch('/api/learning-chat/models',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({apiKey:key.trim()})}));
   if(controller.signal.aborted)return;
   setModels(data.models);setSuggested(data.suggested);if(data.suggested)setModel(data.suggested);
   if(!data.models.length)setError('No matching text models were found. Enter a model ID your API account supports.');
  }catch(e){if(!controller.signal.aborted)setError((e as Error).message);}finally{if(!controller.signal.aborted)setBusy(false);}
 };
 const send=async(event:React.FormEvent)=>{
  event.preventDefault();if(busy||!settings?.configured||!question.trim())return;
  setError('');
  try{lessonChatPrompt({course,module,lesson,question,excerpt});}catch(e){setError((e as Error).message);return;}
  const history=[...messages,{role:'user' as const,content:question.trim()}];
  if(history.length>19){setError('Start a new chat to continue; this conversation has reached its message limit.');return;}
  const controller=new AbortController();pending.current=controller;const current=generation.current;setBusy(true);
  try {
   const data=await readResult(await apiFetch('/api/learning-chat/messages',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({course,module,lesson,excerpt,messages:history.map(m=>({...m,content:m.content.slice(0,10000)}))})}));
   if(current!==generation.current||controller.signal.aborted)return;
   setMessages([...history,{role:'assistant',content:data.reply}]);setQuestion('');
  }catch(e){if(current===generation.current&&!controller.signal.aborted)setError((e as Error).message);}finally{if(current===generation.current&&!controller.signal.aborted)setBusy(false);}
 };
 const selectedText=()=>{
  const selection=window.getSelection(),reader=document.querySelector('[data-reader-scroll]');
  if(!selection?.anchorNode||!selection.focusNode||!reader?.contains(selection.anchorNode)||!reader.contains(selection.focusNode)||!selection.toString().trim()){setError('Select a short passage in the lesson, then choose Use selected lesson text.');return;}
  const text=selection.toString().trim();try{lessonChatPrompt({course,module,lesson,question,excerpt:text});setExcerpt(text);setError('');}catch(e){setError((e as Error).message);}
 };
 return <aside className="learning-chatgpt-panel" aria-label="Learning chat" data-learning-chatgpt>
  <header><div><MessageCircle size={18}/><span><strong>Learning chat</strong><small>OpenAI API · your own account</small></span></div><div><button className="icon-button" aria-label="Chat settings" aria-expanded={showSettings} onClick={()=>setShowSettings(v=>!v)}><Settings2 size={17}/></button><button className="icon-button" aria-label="Hide chat panel" onClick={close}><X size={17}/></button></div></header>
  <div className="learning-chatgpt-body">
   <p className="learning-chatgpt-caption">Chat here while you learn. Uses your personal OpenAI API billing, separately from ChatGPT Plus. No new tab is needed.</p>
   {loading&&<p role="status">Loading your chat connection…</p>}
   {showSettings&&<form className="learning-chatgpt-connect" onSubmit={e=>{e.preventDefault();void changeSettings();}}>
    <h3>Your API connection</h3><p>Your key is encrypted on the Campus server and used only for your requests. It is never shared with other students.</p>
    <label className="mp-field"><span>OpenAI API key</span><input type="password" autoComplete="off" value={key} maxLength={500} required minLength={10} onChange={e=>{setKey(e.target.value);setModels([]);setSuggested('');}} placeholder={settings?.configured?'Enter a replacement key':'Enter your personal API key'} disabled={busy}/></label>
    <Button type="button" variant="outline" disabled={busy||loading||key.trim().length<10} onClick={()=>void findModels()}>Find my models</Button>
    <small>Checks available models with OpenAI. Does not save your key or generate a chat response.</small>
    {models.length>0&&<label className="mp-field"><span>Available text models</span><select value={models.includes(model)?model:''} onChange={e=>setModel(e.target.value)} disabled={busy}><option value="" disabled>Choose a model</option>{models.map(id=><option key={id} value={id}>{id}{id===suggested?' · Suggested':''}</option>)}</select></label>}
    <label className="mp-field"><span>Model ID</span><input value={model} maxLength={100} pattern="[a-zA-Z0-9._:\-]+" required onChange={e=>setModel(e.target.value)} placeholder="Model available to your API account" disabled={busy}/></label>
    <small>{suggested?'Suggested for your account: '+suggested+'.':'Suggested starting model: gpt-4.1-mini, if available to your API account.'} Model listing does not verify API credits or successful chat access. You can also enter a model ID manually.</small>
    <Button type="submit" disabled={busy||loading}>Save API connection</Button>
    {settings?.configured&&<Button type="button" variant="outline" disabled={busy} onClick={()=>void changeSettings(true)}>Disconnect and delete saved key</Button>}
    <small>A ChatGPT password or Google login is not an API key. Saving does not send a model request; the first message verifies key and model access.</small>
    <small>Personal ChatGPT sign-in requires a registered Campus client and separate chat permissions. <a href="https://developers.openai.com/siwc/website" target="_blank" rel="noreferrer">Official sign-in guide ↗</a></small>
   </form>}
   <section className="learning-chatgpt-context"><strong>{lesson}</strong><p>{course} → {module}</p><small>Only this chat, lesson titles and an optional excerpt are sent when you press Send. Terminal output is never collected.</small></section>
   <div className="learning-chat-messages" role="log" aria-label="Lesson conversation" aria-live="polite">
    {!messages.length&&<p className="learning-chatgpt-caption">Ask for an explanation, a practice exercise or help understanding a command.</p>}
    {messages.map((message,index)=><article key={index} className={'learning-chat-message learning-chat-'+message.role}><strong>{message.role==='user'?'You':'Assistant'}</strong><div>{message.role==='assistant'?<ChatMarkdown content={message.content}/>:message.content}</div></article>)}
    {busy&&<p role="status">Working…</p>}<div ref={end}/>
   </div>
   {messages.length>0&&<button type="button" className="mp-inline-link" disabled={busy} onClick={()=>{setMessages([]);setExcerpt('');setError('');}}>New chat</button>}
   <form onSubmit={e=>void send(e)} className="learning-chat-composer">
    <label className="mp-field"><span>Your message</span><textarea rows={3} maxLength={4000} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask about this lesson…" disabled={busy}/></label>
    <div className="learning-prompt-ideas">{[['Explain simply','Explain this topic simply with an example.'],['Practice task','Give me a small exercise in a disposable lab.'],['Quiz me','Quiz me one question at a time.']].map(([label,value])=><button type="button" disabled={busy} key={label} onClick={()=>setQuestion(value)}>{label}</button>)}</div>
    <details><summary>Lesson excerpt · optional</summary><button type="button" className="mp-inline-link" disabled={busy} onClick={selectedText}>Use selected lesson text</button><textarea aria-label="Optional lesson excerpt" value={excerpt} rows={3} maxLength={6000} disabled={busy} onChange={e=>setExcerpt(e.target.value)} placeholder="Paste only what you want to send"/>{excerpt&&<button type="button" disabled={busy} className="mp-inline-link" onClick={()=>setExcerpt('')}>Remove excerpt</button>}</details>
    <Button type="submit" disabled={busy||loading||!settings?.configured||!question.trim()}><Send size={15}/>Send message</Button>
   </form>
   {error&&<p role="alert" className="work-error">{error}</p>}
   <small className="learning-chatgpt-caption">Conversation stays in this lesson session and clears when you leave. AI can make mistakes; review commands before using them.</small>
  </div>
 </aside>;
}
