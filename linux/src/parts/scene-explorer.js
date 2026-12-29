// Learner-controlled scene checkpoints. This only seeks the lesson's authored simulation.
export function createSceneExplorer(stage, player, pause) {
  const panel=document.createElement('div');
  panel.className='scene-explorer';
  panel.hidden=true;
  panel.innerHTML='<div class="scene-explorer-label"><strong>Explore the diagram</strong><output aria-live="polite">Select a step or tap a diagram object.</output></div><div class="scene-explorer-steps" role="group" aria-label="Explore diagram steps"></div>';
  stage.querySelector('#part-bar').before(panel);
  const steps=panel.querySelector('.scene-explorer-steps'), note=panel.querySelector('output');
  let part=null, labels=[], active=-1, frame=0, position=0, enabled=false;
  const points=[.16,.46,.79];
  function cancel(){cancelAnimationFrame(frame);frame=0}
  function setActive(i){
    active=i;
    [...steps.children].forEach((node,n)=>node.setAttribute('aria-pressed',String(n===i)));
    note.textContent=i<0?'Select a step or tap a diagram object.':'Phase '+(i+1)+' of 3: '+labels[i];
  }
  function choose(i) {
    if(!enabled||!Number.isInteger(i)||i<0||i>2)return;
    cancel();pause(true);setActive(i);
    const start=position,end=points[i],started=performance.now();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){player.seek(end);position=end;return}
    const animate=now=>{
      const f=Math.min(1,(now-started)/520);
      const t=start+(end-start)*(f*f*(3-2*f));
      player.seek(t);position=t;
      if(f<1)frame=requestAnimationFrame(animate);else frame=0;
    };
    frame=requestAnimationFrame(animate);
  }
  const svg=stage.querySelector('#part-svg');
  function selectNode(event){
    const target=event.target.closest?.('[data-explore-phase]');
    if(!target)return;
    if(event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
    if(event.type==='keydown')event.preventDefault();
    choose(Number(target.dataset.explorePhase));
  }
  svg.addEventListener('click',selectNode);
  svg.addEventListener('keydown',selectNode);
  return {
    open(current){
      cancel();part=current;position=0;enabled=Boolean(current?.visual && ['route','state','list','tree','switch'].includes(current.visual[0]));
      panel.hidden=!enabled;
      if(!enabled)return;
      const [kind,...items]=current.visual;
      labels=kind==='switch'?['Before',items[0],'After']:items.slice(0,3).map(x=>x.split('|').join(' → '));
      steps.replaceChildren(...labels.map((label,i)=>{
        const button=document.createElement('button');button.type='button';
        button.setAttribute('aria-pressed','false');
        const marker=document.createElement('b');marker.textContent=String(i+1);
        const title=document.createElement('span');title.textContent=label;
        button.append(marker,title);button.onclick=()=>choose(i);return button;
      }));
      setActive(-1);
    },
    show(open){panel.hidden=!enabled||!open;if(!open)cancel()},
    sync(fraction){if(!enabled)return;cancel();position=fraction;setActive(fraction<.29?0:fraction<.60?1:2)},
  };
}
