export function dashboardUrl() {
  return import.meta.env.DEV
    ? import.meta.env.VITE_DASHBOARD_URL || 'http://127.0.0.1:4170/#/devops'
    : '../#/devops';
}

export function dashboardTab(icon, href) {
  return `<a class="tab tab--dashboard" href="${href}" aria-label="Dashboard">${icon('grid', 15)}<span>Dashboard</span></a>`;
}
