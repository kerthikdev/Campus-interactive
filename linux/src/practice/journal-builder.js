import './cron-builder.css';

export function mountJournalBuilder(box) {
  const prose = box.querySelector('.theory-prose');
  prose.insertAdjacentHTML('beforeend', `<form class="cron-builder" aria-labelledby="journal-builder-title">
    <h3 id="journal-builder-title">Build a journal query</h3>
    <div class="cron-builder__fields">
      <label>Service<select name="unit"><option value="nginx.service">Nginx</option><option value="ssh.service">SSH (Debian/Ubuntu)</option><option value="sshd.service">SSH (RHEL family)</option><option value="">All services</option></select></label>
      <label>Time range<select name="range"><option value="1 hour ago">Last hour</option><option value="24 hours ago">Last 24 hours</option><option value="">Any time</option></select></label>
      <label>Priority<select name="priority"><option value="warning">Warning and higher</option><option value="err">Error and higher</option><option value="">Any priority</option></select></label>
      <label>Current boot only<input name="boot" type="checkbox" style="width:auto;min-height:0;justify-self:start"></label>
    </div>
    <figure class="theory-code"><div class="theory-code__bar"><span>Journal query</span><button type="button" data-copy-theory>Copy</button></div>
      <pre tabindex="0"><code aria-live="polite"></code></pre></figure>
  </form>`);
  const form = prose.querySelector('form');
  const output = form.querySelector('code');
  const copy = form.querySelector('[data-copy-theory]');
  const update = () => {
    const { unit, range, priority, boot } = Object.fromEntries(new FormData(form));
    output.textContent = ['sudo journalctl', unit && '-u ' + unit, priority && '-p ' + priority,
      range && '--since "' + range + '"', boot && '-b', '--no-pager'].filter(Boolean).join(' ');
    copy.textContent = 'Copy';
  };
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', update);
  update();
}
