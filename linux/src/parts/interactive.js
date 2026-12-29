import { serviceLab } from './service-lab.js';
import { createSceneExplorer } from './scene-explorer.js';
import { packageLab } from './package-lab.js';
import { EXTENDED_LABS } from './extended-topics.js';
import { processLab } from './process-lab.js';
import { permissionLab } from './permission-lab.js';
import { groupLab } from './group-lab.js';
import { userLab } from './user-lab.js';
import { sandbox } from './sandbox.js';
import { terminalSteps } from './terminal.js';

const LAB_FACTORIES = { users:userLab, groups:groupLab, permissions:permissionLab, processes:processLab, services:serviceLab, packages:packageLab, ...EXTENDED_LABS };

export function interactiveStage(stage, terminal, player, pause) {
  const bar = document.createElement('div');
  bar.className = 'operation-bar';
  bar.innerHTML = '<button class="btn btn--sm" type="button"></button><button class="btn btn--sm" type="button">Open sandbox</button>';
  const [run, toggle] = bar.children;
  const explorer = createSceneExplorer(stage,player,pause);
  const lab = document.createElement('section');
  lab.className = 'operation-lab';
  lab.setAttribute('aria-label','Linux sandbox');
  lab.innerHTML = `
    <header><b>Linux sandbox · Simulation</b><button type="button">Reset</button></header>
    <p></p><div class="lab-state" aria-live="polite"></div>
    <div class="process-list" role="group" aria-label="Inspect a process" hidden></div>
    <div class="service-list process-list" role="group" aria-label="Inspect a service" hidden></div>
    <div class="mode-editor" hidden></div>
    <div class="lab-actions" aria-label="Run a suggested command"></div>
    <pre tabindex="0" role="log"></pre>
    <form><span>$</span><input aria-label="Sandbox command" placeholder="Type a command or use a button above" autocomplete="off" spellcheck="false" autocapitalize="off"><button>Run</button></form>
    <output></output>`;
  stage.querySelector('#part-bar').before(lab,bar);
  const find = selector => lab.querySelector(selector);
  const log = find('pre'), input = find('input'), actions = find('.lab-actions');
  let host, commands, index, lesson, step, resume;
  let lastState=[], attempted=new Map();
  const editor = find('.mode-editor');
  function buildEditor() {
    editor.hidden = !host.editable;
    editor.replaceChildren();
    if (!host.editable) return;
    for (const [i,name] of ['Owner','Group','Others'].entries()) {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = name;
      row.append(label);
      for (const [j,action] of ['Read','Write','Execute'].entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = action;
        button.setAttribute('aria-label',name+' '+action.toLowerCase());
        button.onclick = () => {
          const op = button.getAttribute('aria-pressed') === 'true' ? '-' : '+';
          execute('chmod '+'ugo'[i]+op+'rwx'[j]+' '+host.editable);
        };
        row.append(button);
      }
      editor.append(row);
    }
  }
  const list = find('.process-list');
  const services = find('.service-list');
  function refreshServices() {
    const inspectRows = host.serviceRows ?? host.packageRows;
    services.hidden = !inspectRows;
    lab.classList.toggle('service-lab',Boolean(inspectRows));
    if (!inspectRows) return;
    services.setAttribute('aria-label',host.packageRows ? 'Inspect a package' : 'Inspect a service');
    const focused = services.contains(document.activeElement) ? document.activeElement.dataset.unit : null;
    services.replaceChildren(...inspectRows().map(row => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.unit = row.name;
      button.dataset.state = row.state;
      button.title = 'Inspect '+row.name;
      for (const value of [row.name,row.state,row.boot ?? row.detail]) {
        const cell = document.createElement('span');
        cell.textContent = value;
        button.append(cell);
      }
      button.onclick = () => execute(row.command);
      return button;
    }));
    if (focused) [...services.children].find(b=>b.dataset.unit===focused)?.focus({preventScroll:true});
  }
  function refreshProcesses() {
    list.hidden = !host.rows;
    lab.classList.toggle('process-lab',Boolean(host.rows));
    if (!host.rows) return;
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.pid : null;
    list.replaceChildren(...host.rows().map(row => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.pid = row.pid;
      button.dataset.state = row.state;
      button.title = 'Inspect PID '+row.pid;
      for (const value of [row.pid,row.name,row.state,row.nice]) {
        const cell = document.createElement('span');
        cell.textContent = value;
        button.append(cell);
      }
      button.onclick = () => execute(row.command);
      return button;
    }));
    if (focused) list.querySelector('[data-pid="'+focused+'"]')?.focus({preventScroll:true});
  }
  function refresh() {
    refreshProcesses();
    refreshServices();
    const status = host.status();
    editor.querySelectorAll('button').forEach((button,i) => {
      button.disabled = status[2].length !== 9;
      button.setAttribute('aria-pressed',String(/[rwxst]/.test(status[2][i] ?? '')));
    });
    find('.lab-state').replaceChildren(...status.map((value,i) => {
      const badge = document.createElement('strong');
      badge.textContent = value;
      badge.dataset.changed=String(lastState.length>0&&lastState[i]!==value);
      return badge;
    }));
    lastState=[...status];
    actions.querySelectorAll('button').forEach((button,i)=>{
      const result=attempted.get(host.commands[i]);
      button.dataset.attempted=result===undefined?'':result===0?'success':'observed';
    });
  }
  function execute(cmd) {
    if (!cmd) return;
    const result = host.run(cmd);
    attempted.set(cmd,result.code);
    log.textContent += ['$ '+cmd,result.out,result.err].filter(Boolean).join('\n')+'\n';
    log.scrollTop = log.scrollHeight;
    refresh();
    find('output').textContent = result.solved ? '✓ Goal reached. Keep experimenting or reset.' : result.hint || 'Exit '+result.code+' · Check the state above.';
    find('output').classList.toggle('solved', result.solved);
  }
  function reset() {
    const labFactory = LAB_FACTORIES[lesson];
    host = labFactory ? labFactory(step) : sandbox(lesson,step);
    lastState=[];attempted=new Map();
    find('p').textContent = host.goal;
    buildEditor();
    actions.replaceChildren(...host.commands.map(cmd => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = cmd==='^Z' ? 'Ctrl+Z · Suspend' : cmd;
      button.onclick = () => execute(cmd);
      return button;
    }));
    log.textContent = host.packageRows ? 'Select a package to inspect it or run a command.\n' : host.serviceRows ? 'Select a service to inspect it or run a command.\n' : host.rows ? 'Select a process to inspect it or run a command.\n' : 'Virtual host ready. Follow the exercise goal and suggested commands.\n';
    input.value = '';
    find('output').textContent = '';
    find('output').classList.remove('solved');
    refresh();
  }
  find('header button').onclick = reset;
  find('form').onsubmit = event => {
    event.preventDefault();
    execute(input.value.trim());
    input.value = '';
    input.focus({preventScroll:true});
  };
  function display(open) {
    stage.classList.toggle('sandbox-open',open);
    explorer.show(!open);
    if(open) stage.querySelector('#part-svg').dispatchEvent(new MouseEvent('click',{bubbles:true}));
    lab.hidden = !open;
    run.hidden = open;
    toggle.textContent = open ? 'Back to animation' : 'Open sandbox';
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.onclick = () => {
    const open = lab.hidden;
    if (open) {
      resume = stage.querySelector('#pause-btn span').textContent === 'Pause';
      pause(true);
      if (!host) reset();
    } else if (resume) pause(false);
    display(open);
  };
  function label() {
    run.textContent = index === commands.length ? '↻ Reset commands' : '▶ Run · '+commands[index].command;
  }
  run.onclick = () => {
    pause(true);
    index = index === commands.length ? 0 : index+1;
    terminal.showThrough(index);
    const fraction=index ? .82*index/commands.length : 0;
    player.seek(fraction);
    explorer.sync(fraction);
    label();
  };
  return (id,number,part) => {
    explorer.open(part);
    display(false);
    bar.hidden = !part || !Object.hasOwn(LAB_FACTORIES,id);
    host = null;
    if (bar.hidden) return;
    lesson = id;
    step = number;
    commands = terminalSteps(part.term);
    index = 0;
    terminal.showThrough(0);
    label();
  };
}
