import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sandbox } from '../src/parts/sandbox.js';

const paths = {
  services: ['0121','10','12','0131','01','10','02','02','02','02','0123'],
  packages: ['012','10','021','102','01','10','12','021','01234','10'],
};
for (const [id, routes] of Object.entries(paths)) {
  routes.forEach((route,i) => test(id+' '+(i+1)+' sandbox can be solved and reset', () => {
    const host = sandbox(id,i+1);
    const initial = host.status();
    const results = Array.from(route,n=>host.run(host.commands[n]));
    assert.equal(results.at(-1).solved,true,JSON.stringify(results.at(-1)));
    assert.deepEqual(sandbox(id,i+1).status(),initial);
  }));
}
test('free input changes state and supports failure recovery', () => {
  const host = sandbox('services',1);
  assert.equal(host.run('sudo systemctl stop nginx.service').code,0);
  assert.equal(host.run('curl -I http://localhost').code,7);
  assert.equal(host.run('sudo systemctl start nginx.service').code,0);
  assert.match(host.run('curl -I http://localhost').out,/200 OK/);
});
