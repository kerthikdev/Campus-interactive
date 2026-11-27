import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distinctiveTerms, validateKeynotes } from '../scripts/validate-keynotes.mjs';

test('key notes cover every Linux theory page, stay short, and use terms from the matching source', () => {
  const { counts, errors } = validateKeynotes();
  assert.equal(counts.length, 16);
  assert.deepEqual(errors, [], errors.slice(0, 20).join('\n'));
});

test('key-note grounding recognizes commands, paths, flags and numeric modes', () => {
  const fence = String.fromCharCode(96).repeat(3);
  const terms = distinctiveTerms('## 7.1 Permissions\n' + fence +
    'bash\nchmod 640 /srv/config\n' + fence + '\nUse the --reference form.');
  assert.ok(['chmod', '/srv/config', '640', '--reference'].every(term => terms.has(term)));
  assert.ok(!terms.has('7.1'));
});
