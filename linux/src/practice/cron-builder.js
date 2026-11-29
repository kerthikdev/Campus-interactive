import './cron-builder.css';

export function cronEntry({ frequency, hour, minute, path }) {
  if (!/^(?:[01]?\d|2[0-3])$/.test(hour) || !/^[0-5]?\d$/.test(minute) ||
      !/^\/(?:[\w.-]+\/)*[\w.-]+$/.test(path)) return null;
  const days = { daily: '*', weekdays: '1-5', hourly: '*' };
  if (!Object.hasOwn(days, frequency)) return null;
  const hours = frequency === 'hourly' ? '*' : String(Number(hour));
  return [Number(minute), hours, '*', '*', days[frequency], path].join(' ');
}

export function mountCronBuilder(box) {
  const prose = box.querySelector('.theory-prose');
  prose.insertAdjacentHTML('beforeend', `<form class="cron-builder">
    <h3>Build a user crontab entry</h3>
    <div class="cron-builder__fields">
      <label>Frequency<select name="frequency"><option value="daily">Daily</option><option value="weekdays">Weekdays</option><option value="hourly">Hourly</option></select></label>
      <label>Hour<input name="hour" type="number" min="0" max="23" value="2" required></label>
      <label>Minute<input name="minute" type="number" min="0" max="59" value="0" required></label>
      <label>Script path<input name="path" type="text" value="/usr/local/bin/backup.sh" required></label>
    </div>
    <p>Use an absolute path without spaces or shell punctuation.</p>
    <figure class="theory-code"><div class="theory-code__bar"><span>User crontab entry</span><button type="button" data-copy-theory>Copy</button></div>
      <pre tabindex="0"><code aria-live="polite"></code></pre></figure>
  </form>`);
  const form = prose.querySelector('.cron-builder');
  const output = form.querySelector('code');
  const copy = form.querySelector('[data-copy-theory]');
  const update = () => {
    form.elements.hour.disabled = form.elements.frequency.value === 'hourly';
    const fields = Object.fromEntries(new FormData(form));
    const entry = cronEntry({ hour: '0', ...fields });
    output.textContent = entry ?? 'Enter a valid time and an absolute script path.';
    copy.disabled = !entry;
    copy.textContent = 'Copy';
  };
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  update();
}
