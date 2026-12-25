import { route as __route } from '../clean-url.js';
export const classroomRoute = /^#\/practice\/classroom(?:\/([\w-]+))?\/?$/;

export function createClassroomView(courseId, openSections) {
  let revision = 0;
  let dispose;

  function leave() {
    revision++;
    dispose?.();
    dispose = undefined;
  }

  async function render(box) {
    const current = revision;
    const id = classroomRoute.exec(__route.hash)?.[1];
    box.textContent = 'Opening Whiteboard…';
    try {
      const { mountClassroom } = await import('./classroom.js');
      if (current !== revision) return;
      dispose = mountClassroom(box, {
        courseId, id, openSections,
        loadEditor: async () => (await import('./editor.js')).mountEditor,
      });
    } catch {
      if (current === revision) box.textContent = 'Whiteboard could not open. Try refreshing this page.';
    }
  }

  return { render, leave };
}
