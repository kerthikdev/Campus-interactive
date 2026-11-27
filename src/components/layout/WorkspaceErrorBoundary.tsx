import React from 'react';
import {Link,useLocation} from 'react-router-dom';
import {Button} from '../ui/Button';
class ScreenBoundary extends React.Component<{resetKey:string;children:React.ReactNode},{failed:boolean;message:string}>{
 state={failed:false,message:''};
 static getDerivedStateFromError(error:unknown){return {failed:true,message:error instanceof Error?error.message:'Unknown rendering error'};}
 componentDidUpdate(previous:Readonly<{resetKey:string;children:React.ReactNode}>){if(this.state.failed&&previous.resetKey!==this.props.resetKey)this.setState({failed:false});}
 render(){return this.state.failed?<main className="mp-access-page"><h1>This screen couldn’t be displayed</h1><p>Your saved records are still available. Retry this screen or return to your workspace.</p><div className="flex gap-3 mt-5"><Button onClick={()=>window.location.reload()}>Retry screen</Button><Link className="mp-inline-link" to="/dashboard">Return to workspace</Link></div>{import.meta.env.DEV&&<details className="mt-5"><summary>Local error details</summary><pre className="whitespace-pre-wrap mt-2">{this.state.message}</pre></details>}</main>:this.props.children;}
}
export function WorkspaceErrorBoundary({children}:{children:React.ReactNode}){const location=useLocation();return <ScreenBoundary resetKey={location.pathname+location.search}>{children}</ScreenBoundary>;}
