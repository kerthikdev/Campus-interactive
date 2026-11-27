export function splitGuideSections(content: string) {
  const lines = content.split('\n');
  let insideCode = false;
  const numberedChapters = lines.some(line => {
    if (line.trim().startsWith('```')) insideCode = !insideCode;
    return !insideCode && /^##\s+(?:\*\*)?\d+\./.test(line);
  });
  const introduction: string[] = [];
  const sections: { title: string; content: string }[] = [];
  let current: string[] = introduction;
  let fenced = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) fenced = !fenced;
    if (!fenced && /^##\s+/.test(line) && (!numberedChapters || /^##\s+(?:\*\*)?\d+\./.test(line))) {
      const section = { title: line.replace(/^##\s+/, '').replace(/\*\*/g, '').trim(), content: '' };
      sections.push(section);
      current = [];
    }
    current.push(line);
    if (sections.length) sections[sections.length - 1].content = current.join('\n');
  }
  return { introduction: introduction.join('\n'), sections };
}
