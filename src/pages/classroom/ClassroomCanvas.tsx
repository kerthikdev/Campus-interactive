import React,{useEffect,useRef} from 'react';
import {Excalidraw,MainMenu,WelcomeScreen,TTDDialogTrigger,DiagramToCodePlugin,Sidebar} from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type {ClassroomScene} from '../../lib/classroom';
export default function ClassroomCanvas({scene,readOnly,theme,onChange,onReady,library,onLibraryChange,collaborating=false,onPointerUpdate,presentation=false,followScene=readOnly&&!presentation,toolbar,onTool,onBack,onSave,onControls,onFullscreen,onTheme,canShare=false,canCollaborate=false,tool='',sidebar,onCloseSidebar}:{scene:ClassroomScene;readOnly:boolean;theme:'light'|'dark';onChange:(elements:readonly any[],appState:any,files:any)=>void;onReady:(api:any)=>void;library?:any[];onLibraryChange?:(items:any[])=>void;collaborating?:boolean;onPointerUpdate?:(payload:any)=>void;presentation?:boolean;followScene?:boolean;toolbar?:React.ReactNode;onTool?:(id:string)=>void;onBack?:()=>void;onSave?:()=>void;onControls?:()=>void;onFullscreen?:()=>void;onTheme?:()=>void;canShare?:boolean;canCollaborate?:boolean;tool?:string;sidebar?:React.ReactNode;onCloseSidebar?:()=>void}){
 const api=useRef<any>(null),initial=useRef(scene),routing=useRef(false),toolRef=useRef(tool);toolRef.current=tool;
 useEffect(()=>{if(!api.current)return;if(tool)api.current.toggleSidebar({name:'campus-tools',force:true});else if(api.current.getAppState().openSidebar?.name==='campus-tools')api.current.toggleSidebar({name:'campus-tools',force:false});},[tool]);
 const changed=(elements:readonly any[],state:any,files:any)=>{
  if(!readOnly&&onTool&&!routing.current&&(state.openDialog?.name==='ttd'||state.activeTool?.type==='magicframe')){
   routing.current=true;
   const selected=state.activeTool?.type==='magicframe'?'wireframe':state.openDialog.tab==='mermaid'?'mermaid':'ai';
   queueMicrotask(()=>{api.current?.updateScene({appState:{openDialog:null}});api.current?.setActiveTool({type:'selection'});onTool(selected);routing.current=false;});
  }
  onChange(elements,state,files);
 };
 useEffect(()=>{if(followScene&&api.current){api.current.addFiles(Object.values(scene.files));api.current.updateScene({elements:scene.elements,appState:scene.appState});}},[scene,followScene]);
 return <Excalidraw renderTopRightUI={()=>toolbar?<>{toolbar}</>:null} isCollaborating={collaborating} onPointerUpdate={onPointerUpdate} initialData={{...initial.current,libraryItems:library||[]} as any} excalidrawAPI={value=>{api.current=value;onReady(value);if(toolRef.current)value.toggleSidebar({name:'campus-tools',force:true});}} onChange={changed} viewModeEnabled={readOnly} zenModeEnabled={presentation} onLibraryChange={items=>onLibraryChange?.([...items])} theme={theme} name="OrivianCampus classroom" validateEmbeddable={false} handleKeyboardGlobally={false} UIOptions={{canvasActions:{saveToActiveFile:!readOnly,loadScene:!readOnly,export:{saveFileToDisk:true}}}}>
  {!readOnly&&onTool&&<><TTDDialogTrigger/><DiagramToCodePlugin generate={async()=>{onTool('wireframe');throw new Error('Use Generate in the Wireframe to code sidebar.');}}/></>}
  {onTool&&<Sidebar name="campus-tools" docked onStateChange={state=>{if(!state&&toolRef.current)onCloseSidebar?.();}}><Sidebar.Header/><div className="classroom-native-sidebar-content">{sidebar}</div></Sidebar>}
  {onTool&&<MainMenu>
   {!readOnly&&<MainMenu.DefaultItems.LoadScene/>}
   {!readOnly&&<MainMenu.DefaultItems.SaveToActiveFile/>}
   <MainMenu.DefaultItems.SaveAsImage/>
   {onSave&&!readOnly&&<MainMenu.Item onSelect={onSave}>Save classroom board</MainMenu.Item>}
   {canCollaborate&&<MainMenu.DefaultItems.LiveCollaborationTrigger onSelect={()=>onTool('collaboration')} isCollaborating={collaborating}/>}
   {canShare&&<MainMenu.Item onSelect={()=>onTool('sharing')}>Share saved snapshot</MainMenu.Item>}
   <MainMenu.Separator/>
   <MainMenu.DefaultItems.CommandPalette/>
   <MainMenu.DefaultItems.SearchMenu/>
   <MainMenu.DefaultItems.Help/>
   {!readOnly&&<MainMenu.DefaultItems.ClearCanvas/>}
   <MainMenu.Separator/>

   <MainMenu.Item onSelect={onFullscreen}>Browser full screen</MainMenu.Item>
   <MainMenu.Item onSelect={onControls}>Board controls &amp; exports</MainMenu.Item>
   <MainMenu.Item onSelect={onBack}>All classroom boards</MainMenu.Item>
   <MainMenu.Separator/>
   <MainMenu.Item onSelect={onTheme}>Switch to {theme==='dark'?'light':'dark'} theme</MainMenu.Item>
   {!readOnly&&<MainMenu.DefaultItems.ChangeCanvasBackground/>}
  </MainMenu>}
  <WelcomeScreen><WelcomeScreen.Hints.MenuHint/><WelcomeScreen.Hints.ToolbarHint/><WelcomeScreen.Center><WelcomeScreen.Center.Logo><span className="classroom-welcome-brand">Campus Board</span></WelcomeScreen.Center.Logo><WelcomeScreen.Center.Heading>A clear space for your next idea.</WelcomeScreen.Center.Heading><WelcomeScreen.Center.Menu>
   {!readOnly&&<WelcomeScreen.Center.MenuItemLoadScene/>}<WelcomeScreen.Center.MenuItemHelp/>
   {canCollaborate&&onTool&&<WelcomeScreen.Center.MenuItemLiveCollaborationTrigger onSelect={()=>onTool('collaboration')}/>}
  </WelcomeScreen.Center.Menu><p className="classroom-welcome-note">Your classroom board autosaves to Campus.<br/>Export a drawing to keep an editable copy.</p></WelcomeScreen.Center><WelcomeScreen.Hints.HelpHint/></WelcomeScreen>
 </Excalidraw>;
}
