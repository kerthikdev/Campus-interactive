import './cron-builder.css';

export function mountRecoveryCalculator(box) {
  const prose = box.querySelector('.theory-prose');
  prose.insertAdjacentHTML('beforeend', `<form class="cron-builder" aria-labelledby="recovery-calculator-title">
    <h3 id="recovery-calculator-title">Recovery objective calculator</h3>
    <div class="cron-builder__fields">
      <label>Backup interval (minutes)<input name="interval" type="number" min="1" step="1" value="60" required></label>
      <label>Data size (GiB)<input name="size" type="number" min="0.01" step="any" value="25" required></label>
      <label>Throughput (MiB/s)<input name="rate" type="number" min="0.01" step="any" value="50" required></label>
    </div>
    <p>Transfer time excludes provisioning, verification, and application recovery.</p>
    <output aria-live="polite"></output>
  </form>`);
  const form = prose.querySelector('form');
  const output = form.querySelector('output');
  const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 3 });
  const update = () => {
    const [interval, size, rate] = ['interval', 'size', 'rate'].map(name => form.elements.namedItem(name).valueAsNumber);
    const minutes = size * 1024 / rate / 60;
    output.textContent = form.checkValidity() && Number.isFinite(minutes)
      ? `Scheduling gap: ${format.format(interval)} min. Estimated transfer: ${format.format(minutes)} min.`
      : 'Enter a positive backup interval, data size and throughput.';
  };
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  update();
}
