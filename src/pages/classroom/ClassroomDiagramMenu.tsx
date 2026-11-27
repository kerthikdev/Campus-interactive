import React from 'react';
import {Expand,Minimize,Users,Settings2} from 'lucide-react';
export function ClassroomDiagramMenu({openTool,fullscreen,toggleFullscreen,onControls,canShare=false}:{openTool:(id:string)=>void;activate:(type:string)=>void;fullscreen:boolean;toggleFullscreen:()=>void;readOnly?:boolean;onControls?:()=>void;canShare?:boolean}){
 return <div className="classroom-diagram-menu">
  {canShare&&<button type="button" className="classroom-canvas-share" onClick={()=>openTool('sharing')}><Users size={16}/>Share</button>}
  {onControls&&<button type="button" className="classroom-canvas-menu-button" aria-label="Board controls and exports" title="Board controls and exports" onClick={onControls}><Settings2 size={17}/></button>}
  <button type="button" className="classroom-canvas-menu-button" aria-label={fullscreen?'Exit browser full screen':'Browser full screen'} title={fullscreen?'Exit browser full screen':'Browser full screen'} onClick={toggleFullscreen}>{fullscreen?<Minimize size={17}/>:<Expand size={17}/>}</button>
 </div>;
}
