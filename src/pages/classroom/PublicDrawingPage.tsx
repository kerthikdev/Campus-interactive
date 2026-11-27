import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Button} from '../../components/ui/Button';
import {downloadClassroomScene} from '../../lib/classroom';
import {studioApi} from '../../lib/classroomStudio';
const Canvas=React.lazy(()=>{(window as any).EXCALIDRAW_ASSET_PATH='/excalidraw/';return import('./ClassroomCanvas');});
export function PublicDrawingPage(){
 const [data,setData]=useState<any>(null),[error,setError]=useState('');
 useEffect(()=>{const c=new AbortController(),token=new URLSearchParams(window.location.hash.slice(1)).get('token')||'';studioApi('/public-view',undefined,'POST',{token},c.signal).then(v=>{if(!c.signal.aborted)setData(v);}).catch(e=>{if(!c.signal.aborted)setError(e.message);});return()=>c.abort();},[]);
 return <main className="classroom-workspace p-5"><header className="classroom-board-toolbar"><div><p>OrivianCampus · Shared drawing</p><h1>{data?.title||'Read-only snapshot'}</h1></div><div className="flex gap-3">{data&&<Button variant="outline" onClick={()=>downloadClassroomScene(data.title,data.scene)}>Download drawing</Button>}<Link className="mp-inline-link" to="/login">Open my campus</Link></div></header>{error?<p role="alert" className="classroom-error">{error}</p>:data?<><p className="p-3 text-sm">Saved snapshot · read-only · expires {new Date(data.expiresAt).toLocaleString()}</p><div className="classroom-canvas"><React.Suspense fallback={<p>Loading drawing…</p>}><Canvas scene={data.scene} readOnly theme="light" onChange={()=>{}} onReady={()=>{}}/></React.Suspense></div></>:<p role="status">Opening shared drawing…</p>}</main>;
}
