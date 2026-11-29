import './cron-builder.css';

const incidents = {
  gateway: {
    symptom: 'Nginx returns HTTP 502 immediately after a GitHub Actions release.',
    hypothesis: 'The backend is not listening on the configured upstream address or port.',
    commands: ['systemctl status nginx', 'sudo nginx -t', 'sudo ss -lntp',
      'curl -v http://127.0.0.1:8000/health', 'sudo journalctl -u myapp -n 100'],
    verification: 'The backend health endpoint responds, Nginx forwards successfully, and user-facing errors return to baseline.',
  },
  memory: {
    symptom: 'The application stops during a busy period and restarts unexpectedly.',
    hypothesis: 'Memory pressure may have caused an out-of-memory kill.',
    commands: ['free -h', 'vmstat 1 5', 'sudo journalctl -k -b --no-pager', 'systemctl status myapp'],
    verification: 'Confirm the cause in the logs, then check application stability and memory behavior under a comparable lab workload.',
  },
  disk: {
    symptom: 'The application cannot write new log entries.',
    hypothesis: 'The destination filesystem may be out of blocks or inodes.',
    commands: ['findmnt --target /var/log', 'df -h /var/log', 'df -i /var/log'],
    verification: 'Recheck capacity and confirm the application can write to its intended log destination.',
  },
};

export function mountIncidentPractice(box) {
  const prose = box.querySelector('.theory-prose');
  prose.insertAdjacentHTML('beforeend', `<section class="cron-builder" aria-labelledby="incident-practice-title">
    <h3 id="incident-practice-title">Simulated incident</h3>
    <div class="cron-builder__fields"><label>Incident scenario
      <select><option value="gateway">HTTP 502 after deployment</option><option value="memory">Application restarts under load</option>
      <option value="disk">Application cannot write logs</option></select></label></div>
    <div aria-live="polite">
      <h4>Observed symptom</h4><p data-incident="symptom"></p>
      <h4>First hypothesis to test</h4><p data-incident="hypothesis"></p>
      <figure class="theory-code"><div class="theory-code__bar"><span>Diagnostic commands</span><button type="button" data-copy-theory>Copy</button></div>
        <pre tabindex="0"><code></code></pre></figure>
      <h4>Recovery verification</h4><p data-incident="verification"></p>
    </div>
  </section>`);
  const panel = prose.querySelector('.cron-builder');
  const select = panel.querySelector('select');
  const update = () => {
    const incident = incidents[select.value];
    for (const key of ['symptom', 'hypothesis', 'verification']) {
      panel.querySelector('[data-incident="' + key + '"]').textContent = incident[key];
    }
    panel.querySelector('code').textContent = incident.commands.join('\n');
    panel.querySelector('[data-copy-theory]').textContent = 'Copy';
  };
  select.addEventListener('change', update);
  update();
}
