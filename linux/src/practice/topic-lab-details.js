const loaders = import.meta.glob('../practice-data/*.json', { import: 'default' });

export async function loadTopicLabDetails(topic) {
  return await loaders['../practice-data/' + topic + '.json']?.() ?? [];
}
