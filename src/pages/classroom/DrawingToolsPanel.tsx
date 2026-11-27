import React from 'react';
import {Button} from '../../components/ui/Button';
export function DrawingToolsPanel({api}:{api:React.MutableRefObject<any>}){
 const tools=[['selection','Select','V'],['hand','Pan','H'],['rectangle','Rectangle','R'],['diamond','Diamond','D'],['ellipse','Ellipse','O'],['arrow','Arrow','A'],['line','Line','L'],['freedraw','Draw','P'],['text','Text','T'],['frame','Frame / slide','F'],['eraser','Eraser','E'],['laser','Laser pointer','K']];
 return <aside className="classroom-tools-panel"><h2>Your complete drawing desk</h2><p>Choose a tool here or use the canvas toolbar. Image upload, grouping, alignment, layering, undo/redo and shape styling are available in the editor. Frames become presentation slides.</p><div className="studio-tool-grid">{tools.map(([type,label,key])=><Button key={type} variant="outline" size="sm" onClick={()=>api.current?.setActiveTool({type})}>{label}<kbd>{key}</kbd></Button>)}</div></aside>;
}
