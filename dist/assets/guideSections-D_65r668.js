function u(c){const o=c.split(`
`);let n=!1;const l=o.some(t=>(t.trim().startsWith("```")&&(n=!n),!n&&/^##\s+(?:\*\*)?\d+\./.test(t))),r=[],e=[];let s=r,i=!1;for(const t of o){if(t.trim().startsWith("```")&&(i=!i),!i&&/^##\s+/.test(t)&&(!l||/^##\s+(?:\*\*)?\d+\./.test(t))){const f={title:t.replace(/^##\s+/,"").replace(/\*\*/g,"").trim(),content:""};e.push(f),s=[]}s.push(t),e.length&&(e[e.length-1].content=s.join(`
`))}return{introduction:r.join(`
`),sections:e}}export{u as s};
