import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StaticRouter} from 'react-router-dom/server.js';
import {createServer as httpServer} from 'node:http';
import {createServer} from 'vite';
import {readFile,writeFile,readdir} from 'node:fs/promises';
const transport=httpServer();const server=await createServer({server:{middlewareMode:true,watch:null,hmr:{server:transport}},appType:'custom'});
try{
 const {TrainerHomeContent}=await server.ssrLoadModule('/src/pages/trainer/TrainerHome.tsx');const idle={loading:false,error:'',refresh(){}};
 const now=new Date('2026-11-18T10:00:00Z');const batch={id:'preview-batch',name:'DevOps · Weekend cohort',courseTitle:'Linux & Cloud Engineering',students:24,status:'in_progress'};
 const props={name:'Alex Trainer',org:{name:'Campus preview',timezone:'Asia/Kolkata'},batchId:'',batches:{...idle,data:[batch,{...batch,id:'second',name:'Cloud Foundations',courseTitle:'AWS & Networking',students:18,status:'upcoming'}]},directory:{...idle,data:{asOf:now.toISOString(),students:Array.from({length:24},(_,i)=>({id:'preview-'+i,enrollmentStatus:'enrolled'})),sessions:[{id:'class-1',batchId:batch.id,batchName:batch.name,topic:'Linux users, groups & access control',status:'scheduled',startsAt:'2026-11-18T11:00:00Z',endsAt:'2026-11-18T12:00:00Z'},{id:'class-2',batchId:batch.id,batchName:batch.name,topic:'Hands-on: permissions and least privilege',status:'scheduled',startsAt:'2026-11-19T11:00:00Z',endsAt:'2026-11-19T12:00:00Z'}]}},work:{...idle,data:{attempts:[{id:'review-1',assignmentId:'assignment-1',studentName:'Sample learner',workTitle:'Configure a secure team workspace',batchName:batch.name,status:'received',receivedAt:'2026-11-18T09:00:00Z'},{id:'review-2',assignmentId:'assignment-2',studentName:'Example learner',workTitle:'Linux command-line practice',batchName:'Cloud Foundations',status:'under_review',receivedAt:'2026-11-18T09:30:00Z'}]}},now,refresh(){}};
 const content=renderToStaticMarkup(React.createElement(StaticRouter,null,React.createElement(TrainerHomeContent,props)));
 let css='';for(const name of await readdir('dist/assets'))if(name.endsWith('.css'))css+=await readFile('dist/assets/'+name,'utf8');css+=await readFile('src/pages/trainer/trainerDashboard.css','utf8');
 const doc=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Trainer dashboard review · sample records</title><style>${css} body{margin:0;background:#fafafa;font-family:Inter,system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:24px} .review-label{font:11px system-ui;color:#657087;margin-bottom:12px}</style></head><body><main><p class="review-label">Design verification · sample records only</p>${content}</main></body></html>`;
 await writeFile('/tmp/learnhub-dashboard-review.html',doc);
 console.log('Dashboard preview: /tmp/learnhub-dashboard-review.html');
}finally{await server.close();}
