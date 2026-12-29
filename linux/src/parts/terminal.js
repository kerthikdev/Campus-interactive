// Transcripts are authored examples. Never pass learner input to a shell or a remote service.
export function terminalSteps(lines) {
  const steps = [];
  let pending = [];
  for (const line of lines) {
    const match = line.match(/^((?:[\w.-]+@[\w.-]+:[^$]*)?\$ )(.+)$/);
    if (match) {
      steps.push({ prompt: match[1], command: match[2], before: pending, output: [] });
      pending = [];
    } else if (line.startsWith('# ') || !steps.length || pending.length) {
      pending.push(line);
    } else {
      steps.at(-1).output.push(line);
    }
  }
  if (pending.length && steps.length) steps.at(-1).output.push(...pending);
  return steps;
}

export function createLessonTerminal(card) {
  const transcript = card.querySelector('pre');
  const tools = card.querySelector('.part-tools');
  const toggle = tools.querySelector('[data-mode]');
  const reset = tools.querySelector('[data-reset]');
  const form = card.querySelector('form');
  const input = form.querySelector('input');
  const status = card.querySelector('[role=status]');
  const title = card.querySelector('#term-shell');
  let steps, part, index, trying = false;

  function line(text, style) {
    const span = document.createElement('span');
    span.className = style;
    span.textContent = text;
    transcript.append(span);
  }

  function print(lines) {
    for (const text of lines) {
      const error = text.startsWith('! ');
      line((error ? text.slice(2) : text) + '\n', error ? 'te' : text.startsWith('# ') ? 'tc' : '');
    }
  }

  function showCommand(step) {
    line(step.prompt, 'tp');
    line(step.command + '\n', 'part-command');
  }

  function next() {
    const step = steps[index];
    form.hidden = !step;
    input.value = '';
    if (step) {
      print(step.before);
      line('Try  ', 'tc');
      line(step.command + '\n', 'part-command');
      form.querySelector('.tp').textContent = step.prompt;
      title.textContent = `Command ${index + 1} of ${steps.length}`;
    } else {
      title.textContent = 'Complete';
      line('✓ All commands practised', 'tp');
      reset.focus({ preventScroll: true });
    }
    transcript.scrollTop = transcript.scrollHeight;
  }

  function render() {
    index = 0;
    transcript.replaceChildren();
    transcript.classList.remove('has-listing-motion');
    status.textContent = '';
    input.value = '';
    toggle.textContent = trying ? 'Example' : 'Try commands';
    reset.hidden = form.hidden = !trying;
    if (trying) {
      next();
    } else {
      title.textContent = part.label;
      for (const step of steps) {
        print(step.before);
        showCommand(step);
        print(step.output);
      }
      transcript.scrollTop = 0;
    }
  }

  toggle.onclick = () => {
    trying = !trying;
    render();
    if (trying) input.focus({ preventScroll: true });
  };
  reset.onclick = () => { render(); input.focus({ preventScroll: true }); };
  form.querySelector('[type=button]').onclick = () => {
    input.value = steps[index].command;
    input.focus({ preventScroll: true });
  };
  form.onsubmit = event => {
    event.preventDefault();
    const step = steps[index];
    if (!trying || !step) return;
    if (input.value.trim() !== step.command) {
      status.textContent = 'Match the sample exactly or choose Fill.';
      input.focus({ preventScroll: true });
      return;
    }
    status.textContent = '';
    // Replace the hint with the submitted example and its corresponding output.
    transcript.lastChild.remove();
    transcript.lastChild.remove();
    showCommand(step);
    print(step.output);
    index++;
    next();
    if (steps[index]) input.focus({ preventScroll: true });
  };

  return {
    showThrough(count) {
      trying = false;
      render();
      transcript.replaceChildren();
      for (const step of steps.slice(0, count)) {
        print(step.before);
        showCommand(step);
        print(step.output);
      }
      title.textContent = count ? 'Command ' + count + ' of ' + steps.length : 'Ready';
      if (!count) line('Choose Run above to begin.', 'tc');
      transcript.scrollTop = transcript.scrollHeight;
    },
    open(current) {
      part = current;
      tools.hidden = !part;
      form.hidden = true;
      input.value = '';
      status.textContent = '';
      trying = false;
      if (!part) return;
      steps = terminalSteps(part.term);
      render();
    },
  };
}
