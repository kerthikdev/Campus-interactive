// The detailed lab link is canonical. Standalone labs may have only a step number.
export function groupTopicLabs(labs, details, lesson) {
  const byId = new Map(details.map(lab => [lab.id, lab]));
  const groups = lesson.steps.map(({ title }, index) => ({ step: index + 1, title, labs: [] }));
  const more = { step: 0, title: 'More practice', labs: [] };
  for (const lab of labs) {
    const detail = byId.get(lab.id);
    const link = detail?.learnLink ?? lab.learnLink;
    const match = /^#\/([\w-]+)\/(\d+)$/.exec(link ?? '');
    const step = link ? (match?.[1] === lesson.id ? Number(match[2]) : 0) : lab.step;
    (groups[step - 1] ?? more).labs.push({
      ...lab,
      description: lab.goal ?? detail?.scenario ?? lab.scenario,
      type: lab.brief ? 'Course brief' : detail?.kind ?? lab.kind ?? (lab.legacy || lab.simulated ? 'Simulator' : 'Manual'),
    });
  }
  return [...groups, more].filter(group => group.labs.length);
}

export function labVariants(labs) {
  const titles = new Map();
  for (const lab of labs) {
    const key = lab.title.trim().toLowerCase();
    if (!titles.has(key)) titles.set(key, []);
    titles.get(key).push(lab);
  }
  return [...titles.values()];
}

export function sectionLabProgress(groups, records) {
  const variants = groups.flatMap(group => labVariants(group.labs.filter(lab => !lab.brief)));
  return {
    total: variants.length,
    completed: variants.filter(items => items.some(lab => records[lab.id]?.completed)).length,
  };
}
