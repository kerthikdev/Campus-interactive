import '../pages/classroom/studio.css';
import React,{useEffect,useRef,useState} from 'react';
import {Circle,Pause,Play,Square,Download,X,Mic} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {Button} from './ui/Button';
export const openScreenRecorder=(title:string)=>window.dispatchEvent(new CustomEvent('oriviancampus:record-screen',{detail:{title}}));
export function ScreenRecorder(){
 const {user}=useAuth();const [open,setOpen]=useState(false),[collapsed,setCollapsed]=useState(false),[title,setTitle]=useState('Classroom'),[phase,setPhase]=useState<'idle'|'recording'|'paused'|'ready'>('idle'),[mic,setMic]=useState(false),[error,setError]=useState(''),[seconds,setSeconds]=useState(0),[busy,setBusy]=useState(false),[file,setFile]=useState<{url:string;type:string}|null>(null);
 const recorder=useRef<MediaRecorder|null>(null),tracks=useRef<MediaStreamTrack[]>([]),audio=useRef<AudioContext|null>(null),chunks=useRef<BlobPart[]>([]),size=useRef(0),recordingOwner=useRef(''),mounted=useRef(true),url=useRef('');
 const release=()=>{tracks.current.forEach(t=>{t.onended=null;t.stop();});tracks.current=[];void audio.current?.close();audio.current=null;};
 const stop=()=>{if(recorder.current&&recorder.current.state!=='inactive')recorder.current.stop();release();};
 useEffect(()=>{const show=(event:Event)=>{setTitle((event as CustomEvent).detail?.title||'Classroom');setOpen(true);setCollapsed(false);};window.addEventListener('oriviancampus:record-screen',show);return()=>window.removeEventListener('oriviancampus:record-screen',show);},[]);
 useEffect(()=>{if(recordingOwner.current&&recordingOwner.current!==user?.id){stop();chunks.current=[];if(url.current)URL.revokeObjectURL(url.current);url.current='';setFile(null);setOpen(false);setPhase('idle');recordingOwner.current='';}},[user?.id]);
 useEffect(()=>{if(phase!=='recording')return;const timer=window.setInterval(()=>setSeconds(v=>v+1),1000);return()=>clearInterval(timer);},[phase]);
 useEffect(()=>{if(seconds>=3600&&phase==='recording'){setError('Recording stopped at one hour. Download this clip before starting another.');stop();}},[seconds,phase]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(recorder.current?.state!=='inactive'&&recorder.current||url.current){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[]);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;stop();if(url.current)URL.revokeObjectURL(url.current);};},[]);
 const start=async()=>{
  if(!user||busy)return;setBusy(true);setError('');recordingOwner.current=user.id;
  try{
   if(!navigator.mediaDevices?.getDisplayMedia||typeof MediaRecorder==='undefined')throw new Error('Screen recording is unavailable in this browser. Use a browser with screen capture and MediaRecorder support.');
   const display=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});tracks.current=[...display.getTracks()];
   if(mic){const input=await navigator.mediaDevices.getUserMedia({audio:true});tracks.current.push(...input.getTracks());}
   if(recordingOwner.current!==user.id||!mounted.current){release();return;}
   const video=tracks.current.filter(t=>t.kind==='video'),inputs=tracks.current.filter(t=>t.kind==='audio');let output=new MediaStream(video);
   if(inputs.length){audio.current=new AudioContext();const dest=audio.current.createMediaStreamDestination();for(const t of inputs)audio.current.createMediaStreamSource(new MediaStream([t])).connect(dest);dest.stream.getAudioTracks().forEach(t=>output.addTrack(t));}
   const type=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(v=>MediaRecorder.isTypeSupported(v));
   chunks.current=[];size.current=0;setSeconds(0);if(url.current)URL.revokeObjectURL(url.current);url.current='';setFile(null);
   const recording=new MediaRecorder(output,type?{mimeType:type}:undefined);recorder.current=recording;
   recording.ondataavailable=e=>{if(e.data.size){chunks.current.push(e.data);size.current+=e.data.size;if(size.current>=250*1024*1024&&recording.state!=='inactive'){setError('Recording stopped at 250 MB. Download this clip before starting another.');stop();}}};
   recording.onerror=()=>{setError('The recording stopped unexpectedly. Download the captured portion if available.');stop();};
   recording.onstop=()=>{release();if(!mounted.current||!recordingOwner.current){chunks.current=[];return;}const blob=new Blob(chunks.current,{type:recording.mimeType||'video/webm'});chunks.current=[];if(blob.size){url.current=URL.createObjectURL(blob);setFile({url:url.current,type:blob.type});setPhase('ready');}else{setPhase('idle');setError('No recording data was captured.');}};
   display.getVideoTracks()[0].onended=()=>stop();recording.start(1000);setPhase('recording');
  }catch(e){release();setPhase('idle');setError((e as Error).name==='NotAllowedError'?'Screen or microphone permission was not granted. Nothing was recorded.':(e as Error).message);}finally{setBusy(false);}
 };
 if(!open||!user)return null;
 if(collapsed)return <div className="studio-recorder-mini"><button onClick={()=>setCollapsed(false)} aria-label="Open recording controls"><Circle size={12} fill={phase==='recording'?'#dc2626':'none'}/>{phase==='ready'?'Clip ready':phase==='paused'?'Paused':'Recording'} · {Math.floor(seconds/60)}:{(seconds%60).toString().padStart(2,'0')}</button>{(phase==='recording'||phase==='paused')&&<button onClick={stop} aria-label="Stop recording"><Square size={13}/></button>}</div>;
 return <section className="studio-recorder" aria-label="Local screen recording"><header><strong><Circle size={14} fill={phase==='recording'?'#dc2626':'none'}/>Recording studio</strong><button className="icon-button" aria-label="Minimize recording controls" onClick={()=>{if(phase==='recording'||phase==='paused')setCollapsed(true);else setOpen(false);}}><X size={17}/></button></header><p>Choose a screen or tab. Capture stays on this device; download before signing out. Up to 1 hour / 250 MB per clip.</p><div className="studio-record-time">{Math.floor(seconds/60).toString().padStart(2,'0')}:{(seconds%60).toString().padStart(2,'0')}<small>{phase==='ready'?'Ready to download':phase==='paused'?'Paused':phase==='recording'?'Recording your chosen source':'Ready when you are'}</small></div>{phase==='idle'&&<label className="studio-check"><input type="checkbox" checked={mic} onChange={e=>setMic(e.target.checked)}/><Mic size={15}/>Include my microphone</label>}{error&&<p role="alert">{error}</p>}<div className="flex flex-wrap gap-2">{phase==='idle'&&<Button size="sm" isLoading={busy} onClick={()=>void start()}>Choose source & start</Button>}{(phase==='recording'||phase==='paused')&&<><Button size="sm" variant="outline" onClick={()=>{if(recorder.current?.state==='recording'){recorder.current.pause();setPhase('paused');}else if(recorder.current?.state==='paused'){recorder.current.resume();setPhase('recording');}}}>{phase==='paused'?<Play size={14}/>:<Pause size={14}/>} {phase==='paused'?'Resume':'Pause'}</Button><Button size="sm" variant="danger" onClick={stop}><Square size={14}/>Stop recording</Button></>}{file&&<><a className="tp-primary-link" href={file.url} download={(title.replace(/[^a-z0-9_-]/gi,'_')||'Classroom')+(file.type.includes('mp4')?'.mp4':'.webm')}><Download size={15}/>Download clip</a><Button size="sm" variant="ghost" onClick={()=>{URL.revokeObjectURL(file.url);url.current='';setFile(null);setPhase('idle');setSeconds(0);setError('');}}>Discard clip</Button></>}</div></section>;
}
