import React,{useState} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {certificationWorkspacePath} from '../../lib/certificationNavigation';
import {Button} from '../../components/ui/Button';
const loadGuide=()=>React.lazy(()=>import('./CertificationsPage').then(module=>({default:module.CertificationsPage})));
class GuideBoundary extends React.Component<{children:React.ReactNode;retry:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<section className="work-panel space-y-4" role="alert"><h1>Certification guide could not be loaded</h1><p>Try loading the guide again. If this tab was open during an update, reload the page to get the current version. Your saved study plan is retained.</p><div className="flex flex-wrap gap-3"><Button onClick={()=>{this.props.retry();this.setState({failed:false});}}>Retry certification guide</Button><Button variant="outline" onClick={()=>window.location.reload()}>Reload page</Button></div></section>:this.props.children;}
}
export function CertificationRoute(){
 const [Guide,setGuide]=useState(loadGuide);const location=useLocation();
 return <GuideBoundary key={location.pathname} retry={()=>setGuide(loadGuide)}><React.Suspense fallback={<p className="work-panel" role="status">Loading certification guide…</p>}><Guide/></React.Suspense></GuideBoundary>;
}
export function CertificationEntry(){
 const {user}=useAuth();const location=useLocation(),target=certificationWorkspacePath(user);
 if(target!=='/certifications')return <Navigate to={target+location.search+location.hash} replace/>;
 return <CertificationRoute/>;
}
