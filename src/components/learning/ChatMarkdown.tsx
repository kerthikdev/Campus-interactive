import React,{useMemo,useState} from 'react';
import {marked,type Token,type Tokens} from 'marked';

// Tokens render as React elements. Raw model HTML is never inserted into the DOM.
const decode=(value:string)=>value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(entity,name:string)=>{
 const named:Record<string,string>={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};
 if(name[0]!=='#')return named[name.toLowerCase()]||entity;
 const point=name[1].toLowerCase()==='x'?parseInt(name.slice(2),16):parseInt(name.slice(1),10);
 return Number.isInteger(point)&&point>0&&point<=0x10ffff?String.fromCodePoint(point):entity;
});
function safeLink(href:string){try{const url=new URL(href);return ['https:','http:','mailto:'].includes(url.protocol)?url.href:undefined;}catch{return href.startsWith('#')?href:undefined;}}
function CodeBlock({text,language}:{text:string;language:string}){
 const [copied,setCopied]=useState(false),[error,setError]=useState(false);
 const copy=async()=>{try{await navigator.clipboard.writeText(text);setCopied(true);setError(false);}catch{setError(true);}};
 return <div className="chat-code-block"><div><span>{language||'code'}</span><button type="button" onClick={()=>void copy()} aria-label="Copy code">{copied?'Copied':'Copy'}</button></div><pre tabIndex={0}><code>{text}</code></pre>{error&&<small role="status">Select the code and copy it manually.</small>}</div>;
}
function renderTokens(tokens:Token[],prefix='m'):React.ReactNode{
 return tokens.map((token,index)=>{
  const key=prefix+index,children=()=>renderTokens(('tokens' in token?token.tokens:[])||[],key+'-');
  switch(token.type){
   case 'space':case 'def':return null;
   case 'paragraph':return <p key={key}>{children()}</p>;
   case 'heading':return React.createElement('h'+Math.max(1,Math.min(6,token.depth)),{key},children());
   case 'strong':return <strong key={key}>{children()}</strong>;
   case 'em':return <em key={key}>{children()}</em>;
   case 'del':return <del key={key}>{children()}</del>;
   case 'codespan':return <code key={key}>{decode(token.text)}</code>;
   case 'code':return <CodeBlock key={key} text={token.text} language={(token.lang||'').split(/\s/)[0]}/>;
   case 'blockquote':return <blockquote key={key}>{children()}</blockquote>;
   case 'list':{const items=token.items.map((item:Tokens.ListItem,i:number)=><li key={key+i}>{item.task&&<input type="checkbox" checked={Boolean(item.checked)} readOnly disabled aria-label="Task status"/>}{renderTokens(item.tokens,key+i+'-')}</li>);return token.ordered?<ol key={key} start={typeof token.start==='number'?token.start:undefined}>{items}</ol>:<ul key={key}>{items}</ul>;}
   case 'link':{const href=safeLink(token.href);return href?<a key={key} href={href} target={href.startsWith('#')?undefined:'_blank'} rel="noreferrer noopener">{children()}</a>:<span key={key}>{children()}</span>;}
   case 'image':return <span key={key}>{decode(token.text||'Image')}</span>;
   case 'br':return <br key={key}/>;
   case 'hr':return <hr key={key}/>;
   case 'table':return <div className="chat-table-wrap" key={key}><table><thead><tr>{token.header.map((cell:Tokens.TableCell,i:number)=><th key={i}>{renderTokens(cell.tokens,key+'h'+i)}</th>)}</tr></thead><tbody>{token.rows.map((row:Tokens.TableCell[],i:number)=><tr key={i}>{row.map((cell:Tokens.TableCell,j:number)=><td key={j}>{renderTokens(cell.tokens,key+i+'-'+j)}</td>)}</tr>)}</tbody></table></div>;
   case 'text':return <React.Fragment key={key}>{token.tokens?children():decode(token.text)}</React.Fragment>;
   case 'escape':return <React.Fragment key={key}>{decode(token.text)}</React.Fragment>;
   case 'html':return <React.Fragment key={key}>{token.text}</React.Fragment>;
   default:return <React.Fragment key={key}>{'text' in token?String(token.text):''}</React.Fragment>;
  }
 });
}
export function ChatMarkdown({content}:{content:string}){
 const tokens=useMemo(()=>marked.lexer(content,{gfm:true,breaks:false}),[content]);
 return <div className="chat-markdown">{renderTokens(tokens)}</div>;
}
