import assert from 'node:assert/strict';
import test from 'node:test';
import { PART_LESSONS } from '../src/parts/index.js';
import { terminalSteps } from '../src/parts/terminal.js';

for (const [id, course] of Object.entries(PART_LESSONS)) {
  test(id + ' provides a guided transcript for every part', () => {
    for (const part of course.steps.flatMap(step => step.parts)) {
      const steps = terminalSteps(part.term);
      assert.ok(steps.length, part.scene);
      assert.deepEqual(steps.flatMap(s => [...s.before, s.prompt + s.command, ...s.output]), part.term);
      assert.ok(steps.every(s => s.command.trim() && !s.command.includes('Password:')));
    }
  });
}
test('session prompts and context stay with the right command', () => {
  const steps = terminalSteps(['# Administrator', '$ su - ravi', 'Password:', 'ravi@web01:~$ pwd', '/home/ravi', '# Administrator', '$ id ravi', 'uid=1001(ravi)']);
  assert.equal(steps[1].command, 'pwd');
  assert.deepEqual(steps[1].output, ['/home/ravi']);
  assert.deepEqual(steps[2].before, ['# Administrator']);
});
