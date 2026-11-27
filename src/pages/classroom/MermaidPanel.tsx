import React,{useState} from 'react';
import {Button} from '../../components/ui/Button';
export function MermaidPanel({insert}:{insert:(code:string)=>Promise<void>}){
 const [code,setCode]=useState('flowchart LR\n  A[Commit] --> B[Build]\n  B --> C[Test]\n  C --> D[Deploy]'),[busy,setBusy]=useState(false),[error,setError]=useState('');
 return <aside className="classroom-tools-panel"><h2>Mermaid to editable diagrams</h2><p>Write a flowchart, sequence, class, state or ER diagram. This runs in your browser and needs no AI key. External links, images and configuration directives are disabled.</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{await insert(code);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}><label className="mp-field"><span>Mermaid diagram source</span><textarea value={code} maxLength={6000} rows={7} onChange={e=>setCode(e.target.value)} spellCheck={false}/></label><Button size="sm" type="submit" isLoading={busy}>Insert editable diagram</Button></form>{error&&<p role="alert" className="classroom-tools-error">{error}</p>}</aside>;
}
