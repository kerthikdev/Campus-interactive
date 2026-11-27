import React, { useId, useMemo } from 'react';
import { List, ArrowDown } from 'lucide-react';
import { splitGuideSections } from '../../lib/guideSections';
import { MarkdownViewer } from '../ui/MarkdownViewer';
export function ModuleGuideContent({content}:{content:string}) {
  const prefix = useId();
  const {introduction,sections} = useMemo(()=>splitGuideSections(content),[content]);
  return <div className="module-guide-reader">
    {sections.length>0&&<nav aria-label="Guide contents" className="mb-7 rounded-xl border border-primary-200 dark:border-primary-800 bg-primary-50/60 dark:bg-primary-950/50 p-4 sm:p-5">
      <details><summary className="cursor-pointer text-sm font-semibold min-h-8"><List size={17} className="inline mr-2 text-primary-700 dark:text-primary-200"/>Contents<span className="ml-2 font-normal text-gray-600 dark:text-gray-400">{sections.length} sections · choose where to start</span></summary>
        <ol className="grid sm:grid-cols-2 gap-x-5 gap-y-1 mt-4">{sections.map((section,index)=><li key={index}><button className="w-full text-left min-h-11 py-2 flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200 hover:text-primary-700 dark:hover:text-primary-200 rounded" onClick={()=>{const target=document.getElementById(`${prefix}-section-${index}`);target?.scrollIntoView({block:'start',behavior:'auto'});target?.focus({preventScroll:true});}}><ArrowDown size={14} className="shrink-0 mt-1 text-primary-600 dark:text-primary-300"/>{section.title}</button></li>)}</ol>
      </details>
    </nav>}
    <MarkdownViewer compactTitle content={introduction}/>
    {sections.map((section,index)=><section key={index} id={`${prefix}-section-${index}`} tabIndex={-1} className="scroll-mt-5" aria-label={section.title}><MarkdownViewer compactTitle content={section.content}/></section>)}
  </div>;
}
