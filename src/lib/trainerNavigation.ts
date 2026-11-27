// Keep shared learning links inside the trainer's workspace, including old bookmarks.
export function trainerDestination(destination: string): string {
  if (!destination.startsWith('/') || destination.startsWith('//') || destination.startsWith('/trainer/')) return destination;
  const url = new URL(destination, 'https://workspace.invalid');
  const path = url.pathname;
  if (path === '/courses' || path.startsWith('/courses/')) url.pathname = path.replace('/courses', '/trainer/library');
  else if (path === '/certifications' || path === '/why-linux' || path === '/roadmap' || path === '/sandbox' || path === '/classroom') url.pathname = '/trainer' + path;
  else if (path === '/profile' || path === '/settings') url.pathname = '/trainer/account';
  else if (path === '/calendar') url.pathname = '/trainer/calendar';
  else if (path === '/analytics') url.pathname = '/trainer/reports';
  else if (path === '/students' || path.startsWith('/students/')) url.pathname = '/trainer/students';
  else if (path === '/team' || path === '/users') url.pathname = '/trainer/invitations';
  else if (path === '/blog' || path.startsWith('/blog/')) { url.pathname = '/trainer/batches'; url.searchParams.set('tab', 'blogs'); }
  else if (['/work', '/learning-work', '/tasks', '/projects', '/assignments', '/notifications'].includes(path) || path.startsWith('/assignments/')) {
    url.pathname = '/trainer/work';
    if (path === '/tasks') url.searchParams.set('type', 'task');
    if (path === '/projects') url.searchParams.set('type', 'project');
    if (path === '/notifications') url.searchParams.set('view', 'notifications');
  } else url.pathname = path === '/dashboard' || path === '/' ? '/trainer/batches' : '/trainer/dashboard';
  return url.pathname + url.search + url.hash;
}

export function trainerBatchDestination(pathname: string, search: string, batchId: string): string {
  const params = new URLSearchParams(search);
  // A batch switch must never carry an item, student or session belonging to the previous batch.
  if (pathname === '/trainer/invitations') return '/trainer/batches/' + encodeURIComponent(batchId) + '?tab=invitations';
  if (pathname === '/trainer/batches' || pathname.startsWith('/trainer/batches/')) return '/trainer/batches/' + encodeURIComponent(batchId) + '?tab=' + encodeURIComponent(params.get('tab') || 'overview');
  for (const key of ['assignment', 'item', 'builder', 'template', 'section', 'student', 'session', 'review', 'board', 'lesson', 'class']) params.delete(key);
  params.set('batch', batchId);
  return pathname + '?' + params.toString();
}
