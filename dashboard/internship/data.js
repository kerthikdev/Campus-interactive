// Edit this file before opening internship applications. Empty/TODO values are
// intentionally omitted from the page; no cohort facts are assumed here.
export const INTERNSHIP = {
  programName: 'Orivian Campus Internship',
  schemaDescription: '', // Add a confirmed public description before enabling structured data.
  open: true,
  cohort: 'TODO_OWNER: cohort name',
  deadline: '', // ISO date, for example 2027-01-31
  startDate: '',
  duration: 'TODO_OWNER: program duration',
  mode: 'TODO_OWNER: remote, hybrid, or on-site',
  location: '',
  stipend: '',
  hoursPerWeek: '',
  seats: null,
  eligibility: ['TODO_OWNER: confirmed eligibility criteria'],
  outcomes: {
    certificate: false,
    mentorFeedback: false,
    portfolioProject: false,
    recommendation: false,
  },
  tracks: [
    {
      id: 'devops', title: 'DevOps Intern', enabled: true,
      summary: 'Connect Linux, networking, source control, containers, and delivery workflows.',
      skills: ['Linux', 'Networking', 'Git', 'Docker', 'CI/CD', 'Kubernetes'],
      build: 'A delivery workflow that brings an application from source to a running environment.',
      prerequisites: ['lx', 'nw', 'git', 'docker', 'cicd', 'kubernetes'],
    },
    {
      id: 'cloud', title: 'Cloud Intern', enabled: true,
      summary: 'Explore cloud foundations and infrastructure described as code.',
      skills: ['AWS', 'Terraform'],
      build: 'A small cloud environment described and reviewed as infrastructure code.',
      prerequisites: ['aws', 'terraform'],
    },
    {
      id: 'sre', title: 'SRE Intern', enabled: true,
      summary: 'Study service reliability through signals, operations, and recovery.',
      skills: ['Monitoring', 'Logging', 'SRE'],
      build: 'A service reliability review using operational signals and a response plan.',
      prerequisites: ['monitoring', 'logging-tracing', 'sre-concepts'],
    },
    {
      id: 'ai', title: 'AI Intern', enabled: true,
      summary: 'Explore the ideas and tools covered by the AI learning track.',
      skills: ['AI'],
      build: 'A small applied AI project with its assumptions and results documented.',
      prerequisites: ['ai'],
    },
    {
      id: 'system-design', title: 'System Design / Backend Intern', enabled: true,
      summary: 'Practice turning requirements into a clear system design.',
      skills: ['System design', 'Backend fundamentals'],
      build: 'A documented service design with its main components and trade-offs.',
      prerequisites: ['sd'],
    },
  ],
  timeline: [
    { title: 'Apply', date: '' },
    { title: 'Short screening task', date: 'TODO_OWNER: timing' },
    { title: 'Interview', date: 'TODO_OWNER: timing' },
    { title: 'Offer decision', date: 'TODO_OWNER: timing' },
    { title: 'Onboarding', date: 'TODO_OWNER: timing' },
    { title: 'Weekly mentor reviews', date: '' },
    { title: 'Final project demo', date: 'TODO_OWNER: timing' },
    { title: 'Certificate', date: '', requiresOutcome: 'certificate' },
  ],
  faqs: [
    { id: 'eligibility', q: 'Who can apply?' },
    { id: 'mode', q: 'Is the internship remote?' },
    { id: 'experience', q: 'Do I need prior experience?' },
    { id: 'time', q: 'How much time does it take?' },
    { id: 'outcomes', q: 'What will I get at the end?' },
    { id: 'response', q: 'How will I hear back?' },
  ],
  apply: { method: '', email: '', formUrl: '' }, // method: 'email' or 'form'
  contact: { email: '' },
};

export const COURSE_LINKS = {
  lx: { name: 'Linux', prefix: 'lx:', href: '../linux/' },
  nw: { name: 'Networking', prefix: 'nw:', href: '../networking/' },
  git: { name: 'Git & GitHub', prefix: 'git:', href: '../git/' },
  docker: { name: 'Docker', prefix: 'docker:', href: '../docker/' },
  cicd: { name: 'CI/CD', prefix: 'cicd:', href: '../cicd/' },
  kubernetes: { name: 'Kubernetes', prefix: 'kubernetes:', href: '../kubernetes/' },
  aws: { name: 'AWS', prefix: 'aws:', href: '../aws/' },
  terraform: { name: 'Terraform', prefix: 'terraform:', href: '../terraform/' },
  monitoring: { name: 'Monitoring', prefix: 'monitoring:', href: '../monitoring/' },
  'logging-tracing': { name: 'Logging & Tracing', prefix: 'logging-tracing:', href: '../logging-tracing/' },
  'sre-concepts': { name: 'SRE Concepts', prefix: 'sre-concepts:', href: '../sre-concepts/' },
  ai: { name: 'AI', prefix: 'ai:', href: '../ai/' },
  sd: { name: 'System Design', prefix: 'sd:', href: '../system-design/' },
};
