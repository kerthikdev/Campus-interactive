import assert from 'node:assert/strict';

const nonempty = (item) => typeof item === 'string' && item.trim().length > 0;
const texts = (items) => Array.isArray(items) && items.length && items.every(nonempty);
const id = (item) => typeof item === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item);
const unique = (rows, key) => assert.equal(new Set(rows.map((row) => row[key])).size, rows.length, key);
const minutes = (item) => Number.isInteger(item) && item > 0;
const fields = (item, keys) => assert.ok(keys.every((key) => nonempty(item[key])), item.id + ': ' + keys.join(', '));

export function validatePracticeData({ theory, labs, projects, quiz }, syllabus) {
  const topics = new Map(syllabus.map(([key, name, items]) => [key, { name, items }]));
  assert.doesNotMatch(JSON.stringify({ theory, labs, projects, quiz }), /\b(TODO|TBD|lorem ipsum|coming soon)\b/i);
  unique(theory, 'id');
  unique(labs, 'id');
  unique(projects, 'id');
  unique(quiz, 'topic');
  for (const module of theory) {
    const topic = topics.get(module.id);
    assert.ok(topic, module.id);
    assert.equal(module.title, topic.name, module.id);
    assert.ok(module.topics.length > 0);
    unique(module.topics, 'id');
    unique(module.topics, 'step');
    for (const page of module.topics) {
      assert.ok(id(page.id) && minutes(page.minutes) && nonempty(page.title), page.id);
      assert.ok(texts(page.body) && texts(page.takeaways) && texts(page.keyNotes), module.id + '/' + page.id);
      if (page.example) assert.ok(texts(page.example));
    }
    for (const [label, index] of topic.items) {
      assert.equal(module.topics.find(({ step }) => step === index + 1)?.title, label, module.id + ' step ' + (index + 1));
    }
  }
  for (const lab of labs) {
    assert.ok(id(lab.id) && topics.has(lab.topic) && minutes(lab.minutes), lab.id);
    fields(lab, ['title', 'level', 'goal', 'solution']);
    assert.ok(texts(lab.checks) && texts(lab.hints), lab.id);
    assert.ok(Array.isArray(lab.steps) && lab.steps.length, lab.id);
    for (const step of lab.steps) {
      assert.ok(nonempty(step.text), lab.id);
      if (step.cmd !== undefined) assert.ok(nonempty(step.cmd), lab.id);
      if (step.expect !== undefined) assert.equal(typeof step.expect, 'string');
    }
  }
  for (const project of projects) {
    assert.ok(id(project.id) && minutes(project.minutes) && project.minutes >= 60 && project.minutes <= 180, project.id);
    fields(project, ['title', 'level', 'scenario', 'solution', 'architecture']);
    for (const key of ['requirements', 'stretch', 'deliverables', 'rubric', 'mistakes']) assert.ok(texts(project[key]), project.id + ': ' + key);
  }
  unique(quiz.flatMap(({ questions }) => questions), 'id');
  for (const bank of quiz) {
    assert.ok(topics.has(bank.topic));
    assert.ok(bank.questions.length >= 8 && bank.questions.length <= 15, bank.topic);
    for (const question of bank.questions) {
      assert.ok(id(question.id), question.id);
      fields(question, ['q', 'why']);
      assert.ok(['single-choice', 'multi-select', 'command-output', 'fix-config'].includes(question.type), question.id);
      assert.ok(texts(question.options) && question.options.length >= 3, question.id);
      assert.equal(new Set(question.options).size, question.options.length, question.id);
      const multi = question.type === 'multi-select';
      if (multi) assert.ok(Array.isArray(question.answer) && question.answer.length > 1, question.id);
      else assert.ok(Number.isInteger(question.answer), question.id);
      const answers = [].concat(question.answer);
      assert.equal(new Set(answers).size, answers.length, question.id);
      assert.ok(answers.every((a) => Number.isInteger(a) && a >= 0 && a < question.options.length), question.id);
    }
  }
}
