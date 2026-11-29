import './cron-builder.css';

const namespaces = {
  pid: ['PID', 'Process IDs and visibility. A container process can be PID 1 inside while the host sees a different PID.', 'Ancestor PID namespaces can observe descendants. CPU and memory limits are separate.'],
  mnt: ['Mount', 'The list of filesystems mounted into a process’s path tree.', 'Separate mount views can still expose the same underlying files.'],
  net: ['Network', 'Interfaces, routes and sockets in a private network stack.', 'Reachability depends on how the namespace is connected and filtered.'],
  uts: ['UTS', 'Hostname and NIS domain name.', 'Changing a hostname does not create a separate network stack.'],
  ipc: ['IPC', 'System V IPC objects and POSIX message queues.', 'It does not isolate all forms of communication between processes.'],
  user: ['User', 'User and group ID mappings and scoped capabilities.', 'Root inside the namespace can map to an unprivileged user outside.'],
  cgroup: ['Cgroup', 'The view of cgroup paths visible to a process.', 'Limits are configured by cgroup controllers separately.'],
  time: ['Time', 'Offsets for selected monotonic and boot-time clocks.', 'Wall-clock time is not virtualized by this namespace.'],
};

export function mountNamespaceExplorer(box) {
  const prose = box.querySelector('.theory-prose');
  prose.insertAdjacentHTML('beforeend', `<section class="cron-builder" aria-labelledby="namespace-explorer-title">
    <h3 id="namespace-explorer-title">Namespace explorer</h3>
    <div class="cron-builder__fields"><label>Namespace type<select>${Object.entries(namespaces).map(([id, [label]]) =>
      `<option value="${id}">${label}</option>`).join('')}</select></label></div>
    <div aria-live="polite"><p data-namespace-description></p><p data-namespace-limitation></p>
      <figure class="theory-code"><div class="theory-code__bar"><span>Inspect current namespace</span><button type="button" data-copy-theory>Copy</button></div>
        <pre tabindex="0"><code></code></pre></figure>
    </div>
  </section>`);
  const panel = prose.querySelector('.cron-builder');
  const select = panel.querySelector('select');
  const update = () => {
    const [, explanation, limit] = namespaces[select.value];
    panel.querySelector('[data-namespace-description]').textContent = explanation;
    panel.querySelector('[data-namespace-limitation]').textContent = 'Limit: ' + limit;
    panel.querySelector('code').textContent = 'readlink /proc/self/ns/' + select.value;
    panel.querySelector('[data-copy-theory]').textContent = 'Copy';
  };
  select.addEventListener('change', update);
  update();
}
