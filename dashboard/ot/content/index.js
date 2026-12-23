// Teaching text for every OT sub-section, one file per course.
// Shape: { [sectionId]: [[body, keyTakeaway], ...] } in the same order as sections.js.
const modules = import.meta.glob('./*.js', { eager: true });
const CONTENT = {};
for (const [path, mod] of Object.entries(modules)) if (!path.endsWith('/index.js')) Object.assign(CONTENT, mod.default);
export default CONTENT;
