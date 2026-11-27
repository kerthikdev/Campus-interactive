import React,{useState} from 'react';
import {Button} from '../ui/Button';
import {invitationLink} from '../../lib/invitations';
export function InvitationLinkButton({email,code}:{email:string;code:string}){const [status,setStatus]=useState('');return <div><Button variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(invitationLink(email,code,window.location.origin));setStatus('Invitation link copied.');}catch{setStatus('Clipboard unavailable. Copy the one-time code instead.');}}}>Copy invitation link</Button>{status&&<p role="status" className="text-xs mt-2">{status}</p>}</div>;}
