// The first three routes retain existing reading progress. Later lessons
// open their corresponding chapters in the supplied masterclass.
const sshTopics = [
  'overview/part-1', 'ssh/part-1', 'ssh-keys/part-1',
  'masterclass/chapter-8', 'masterclass/chapter-9',
  'masterclass/chapter-6', 'masterclass/chapter-14',
];

export function sshTheoryRoute(index) {
  const topic = sshTopics[index];
  return topic ? 'ssh/' + topic : null;
}
