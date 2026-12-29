import assert from 'node:assert/strict';
import test from 'node:test';
import { PARTS, LABS } from '../src/parts/extended-workflows.js';
import { operationScenes } from '../src/parts/operations-scenes.js';
import { terminalSteps } from '../src/parts/terminal.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import text from '../src/lessons/ch18-text.js';
import env from '../src/lessons/ch19-env.js';
import troubleshooting from '../src/lessons/ch20-troubleshooting.js';
import webserver from '../src/lessons/ch21-webserver.js';

const authored = {...text,...env,...troubleshooting,...webserver};
const counts = {text: 8, env: 7, troubleshooting: 7, webserver: 6};
for (const [id, lesson] of Object.entries(PARTS)) {
  test(id + ': parts match original expanded order and valid visuals', () => {
    const before = expandLesson(id, authored[id]);
    assert.equal(lesson.steps.length, counts[id]);
    assert.deepEqual(lesson.steps.map(s=>s.title), before.steps.map(s=>s.title));
    const scenes = new Set();
    for (const {parts, questions} of lesson.steps) {
      assert.ok(parts.length >= 2);
      assert.ok(questions.length >= 2);
      for (const p of parts) {
        assert.ok(!scenes.has(p.scene));
        scenes.add(p.scene);
        assert.ok(p.label.length <= 19);
        assert.ok(p.key.split(/\s+/).length <= 15);
        for (const t of [...p.body,p.key,p.example]) {
          for (const sentence of t.split(/(?<=[.?!])\s/)) {
            assert.ok(sentence.split(/\s+/).length <= 27, sentence);
          }
        }
        assert.ok(p.term.every(line => line.length <= 72), p.label);
        assert.equal(terminalSteps(p.term).length, 1);
        assert.equal(p.practice.choices.length, 2);
        assert.ok(p.practice.choices.some(c=>c.label===p.practice.answer));
        assert.ok(['route','list','state','tree'].includes(p.visual[0]));
      }
      assert.ok(questions.every(q=>q.options.includes(q.answer) && q.why));
    }
    assert.equal(Object.keys(operationScenes(lesson)).length, scenes.size);
  });
  for (const [index, entry] of lesson.steps.entries()) {
    test(id + ' step ' + (index+1) + ': solves using listed commands and resets', () => {
      const lab = LABS[id](index+1);
      assert.ok(lab.goal.includes('virtual fixture'));
      assert.equal(lab.commands.length, entry.parts.length);
      assert.equal(lab.run('curl https://example.invalid/user').solved, false);
      const future = lab.commands.slice(1).find(cmd => cmd !== lab.commands[0]);
      if (future) {
        const initial = lab.status();
        assert.equal(lab.run(future).solved, false);
        assert.deepEqual(lab.status(), initial);
      }
      for (const [i, command] of lab.commands.entries()) {
        const result = lab.run(command);
        assert.equal(result.solved, i===lab.commands.length-1);
        assert.equal(result.out?.trim() ?? '', entry.parts[i].term.slice(1).join('\n').trim());
      }
      assert.equal(lab.status()[2], 'Verified');
      assert.equal(LABS[id](index+1).status()[1], 'Completed 0/' + lab.commands.length);
    });
  }
}

test('environment model verifies child changes, temporary overrides and export attributes', () => {
  const parent = LABS.env(1);
  assert.equal(parent.run('export COURSE=linux').code, 0);
  assert.equal(parent.run("bash -c 'export COURSE=child; printenv COURSE'").out, 'child');
  const inherited = parent.run('printenv COURSE');
  assert.equal(inherited.out, 'linux');
  assert.equal(inherited.solved, true);

  const temporary = LABS.env(2);
  assert.equal(temporary.run('printenv HOME').out, '/home/alex');
  assert.equal(temporary.run('printenv COURSE').out, 'linux');
  assert.equal(temporary.run('env COURSE=demo printenv COURSE').out, 'demo');
  assert.equal(temporary.run('printenv COURSE').out, 'linux');

  const local = LABS.env(4);
  assert.equal(local.run('COURSE=linux').code, 0);
  const noExport = local.run('printenv COURSE');
  assert.equal(noExport.code, 1);
  assert.equal(noExport.out, '');
  assert.equal(noExport.solved, false);
  assert.equal(local.run('export COURSE').code, 0);
  assert.equal(local.run('printenv COURSE').out, 'linux');

  const login = LABS.env(6);
  assert.match(login.run('ls -a ~').out, /\.profile/);
  assert.match(login.run('cat ~/.profile').out, /export COURSE=linux/);
  assert.equal(login.run("env -u COURSE bash -lc 'printenv COURSE'").out, 'linux');
  const parentStill = login.run('printenv COURSE');
  assert.equal(parentStill.out, 'parent');
  assert.equal(parentStill.solved, true);
});

test('troubleshooting CPU and memory report independent interval evidence', () => {
  const cpu = LABS.troubleshooting(2);
  assert.match(cpu.run('uptime').out, /7.21/);
  assert.equal(cpu.run('nproc').out, '4');
  const samples = cpu.run('vmstat 1 3').out.split('\n');
  assert.equal(samples.length, 4);
  assert.match(samples.at(-1), /91 5 3 1 0$/);
  assert.match(cpu.run('ps -eo pid,comm,pcpu --sort=-pcpu | head -n 3').out, /render-worker/);

  const memory = LABS.troubleshooting(3);
  assert.match(memory.run('free -h').out, /Swap:\s+2.0Gi 1.5Gi 512Mi/);
  const pressure = memory.run('vmstat 1 3').out.split('\n');
  assert.equal(pressure.length, 4);
  for (const row of pressure.slice(2)) {
    assert.equal(Number(row.trim().split(/\s+/)[2]), 1572864);
    assert.ok(Number(row.trim().split(/\s+/)[6]) > 0);
    assert.ok(Number(row.trim().split(/\s+/)[7]) > 0);
  }
  assert.match(memory.run('journalctl -k -n 10 --no-pager').out, /Killed process 2415/);
});

test('troubleshooting service cannot skip repair and must recheck syntax before restart', () => {
  const lab = LABS.troubleshooting(6);
  assert.equal(lab.run('sudo systemctl restart nginx.service').code, 1);
  assert.equal(lab.run('curl -I http://127.0.0.1/').code, 7);
  assert.equal(lab.run('systemctl status nginx.service --no-pager').code, 3);
  assert.match(lab.run('journalctl -u nginx.service -n 10 --no-pager').out, /unexpected/);
  assert.equal(lab.run('sudo nginx -t').code, 1);
  assert.equal(lab.run('sudo systemctl restart nginx.service').code, 1);
  assert.equal(lab.run('sudo cp nginx.conf.reviewed /etc/nginx/nginx.conf').code, 0);
  assert.equal(lab.run('sudo nginx -t').code, 0);
  assert.equal(lab.run('sudo systemctl restart nginx.service').code, 0);
  assert.equal(lab.run('systemctl is-active nginx.service').out, 'active');
  const recovered = lab.run('curl -I http://127.0.0.1/');
  assert.match(recovered.out, /200 OK/);
  assert.equal(recovered.solved, true);
  assert.equal(LABS.troubleshooting(6).run('curl -I http://127.0.0.1/').code, 7);
});

test('recap starts inactive service only after targeted state and config evidence', () => {
  const lab = LABS.troubleshooting(7);
  assert.equal(lab.run('curl -I http://127.0.0.1/').code, 7);
  assert.match(lab.run('systemctl --failed --no-pager').out, /0 loaded units/);
  assert.match(lab.run('systemctl status nginx.service --no-pager').out, /inactive/);
  assert.equal(lab.run('sudo nginx -t').code, 0);
  assert.equal(lab.run('sudo systemctl start nginx.service').code, 0);
  assert.equal(lab.run('systemctl is-active nginx.service').out, 'active');
  assert.equal(lab.run('curl -I http://127.0.0.1/').solved, true);
});

test('webserver separates SNI, authenticated HTTPS, ACME rehearsal and config validation', () => {
  const tls = LABS.webserver(5);
  assert.equal(tls.run('sudo certbot renew --dry-run').code, 1);
  assert.match(tls.run('openssl s_client -connect 127.0.0.1:443 -servername lab.example').out, /Verify return code: 0/);
  assert.match(tls.run('curl -i --resolve lab.example:443:127.0.0.1 https://lab.example/').out, /200 OK/);
  const rehearsal = tls.run('sudo certbot renew --dry-run');
  assert.match(rehearsal.out, /simulated renewals succeeded/);
  assert.equal(rehearsal.solved, true);
  assert.equal(PARTS.webserver.steps[4].parts[0].practice.answer, 'No');

  const apache = LABS.webserver(3);
  assert.match(apache.run('sudo apachectl -S').out, /b.example.com/);
  assert.equal(apache.run('sudo apachectl configtest').out, 'Syntax OK');
  assert.match(apache.run("curl -H 'Host: a.example.com' http://127.0.0.1/").out, /Site A/);
  assert.match(apache.run("curl -H 'Host: b.example.com' http://127.0.0.1/").out, /Site B/);

  const proxy = LABS.webserver(4);
  assert.match(proxy.run('curl -i http://127.0.0.1:8080/').out, /200 OK/);
  assert.match(proxy.run('curl -i http://127.0.0.1/').out, /200 OK/);
  const failure = proxy.run('curl -i http://127.0.0.1/');
  assert.equal(failure.code, 0);
  assert.match(failure.out, /502 Bad Gateway/);
  assert.match(proxy.run('tail -n 1 /var/log/nginx/error.log').out, /Connection refused/);
});
