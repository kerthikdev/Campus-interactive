const loaders = import.meta.glob('./theory-diagram-maps/*.js');

export async function loadTheoryDiagram(route) {
  const section = route.split('/')[0];
  const module = await loaders['./theory-diagram-maps/' + section + '.js']?.();
  return module?.[section + 'Diagrams']?.[route];
}
