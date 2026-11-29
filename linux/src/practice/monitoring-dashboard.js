import './monitoring-dashboard.css';

const scenarios = {
  healthy: [24, 48, 36, 85, 'No clear resource pressure. Check service-level signals and trends.'],
  cpu: [96, 51, 37, 410, 'Investigate CPU pressure. Compare load with the number of CPUs and inspect the busiest processes.'],
  memory: [37, 95, 38, 320, 'Check available memory and swap activity. High memory use alone cannot establish a shortage.'],
  disk: [29, 52, 98, 240, 'Check the affected filesystem and inode usage. Capacity and disk I/O latency are separate measurements.'],
};
const labels = ['CPU utilization', 'Memory utilization', 'Disk capacity used', 'HTTP latency'];

export function mountMonitoringDashboard(box) {
  const prose = box.querySelector('.theory-prose');
  prose.insertAdjacentHTML('beforeend', `<section class="monitoring-dashboard" aria-labelledby="monitoring-dashboard-title">
    <h3 id="monitoring-dashboard-title">Simulated server metrics</h3>
    <label>Incident scenario <select>
      <option value="healthy">Healthy server</option><option value="cpu">High CPU utilization</option>
      <option value="memory">High memory utilization</option><option value="disk">Disk nearly full</option>
    </select></label>
    <div aria-live="polite">
      <dl>${labels.map(label => `<div><dt>${label}</dt><dd></dd></div>`).join('')}</dl>
      <p></p>
    </div>
  </section>`);
  const dashboard = prose.querySelector('.monitoring-dashboard');
  const select = dashboard.querySelector('select');
  const values = dashboard.querySelectorAll('dd');
  const assessment = dashboard.querySelector('p');
  const update = () => {
    const [cpu, memory, disk, latency, text] = scenarios[select.value];
    [cpu + '%', memory + '%', disk + '%', latency + ' ms'].forEach((value, index) => {
      values[index].textContent = value;
    });
    assessment.textContent = text;
  };
  select.addEventListener('change', update);
  update();
}
