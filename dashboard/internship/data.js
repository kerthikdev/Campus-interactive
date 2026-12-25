// Defaults for the internship portal. Cohort details (dates, mode, stipend, eligibility…) are
// edited in the admin portal under "Programme"; saved values replace the ones here.
// Empty/TODO values are left off the page; no cohort facts are assumed.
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
  // How a candidate moves through the portal. These match the stages in the admin portal.
  timeline: [
    { title: 'Apply', body: 'Choose a role and fill in one form. You get a reference ID straight away.' },
    { title: 'Screening test', body: 'Ten questions: five shared, five for your role. 70% to pass, one attempt.' },
    { title: 'Review', body: 'The internship team reads your application and test result.' },
    { title: 'Interview', body: 'If you are shortlisted, details appear in My application.' },
    { title: 'Offer', body: 'The team’s decision is posted to the same page.' },
    { title: 'Learn', body: 'You are assigned campus courses that fit your role.' },
    { title: 'Projects', body: 'Submit a link to your work and read the feedback on it.' },
    { title: 'Final review', body: 'Your completed work is checked and your result is recorded.' },
  ],
  faqs: [
    { id: 'eligibility', q: 'Who can apply?' },
    { id: 'mode', q: 'Is the internship remote?' },
    { id: 'time', q: 'How much time does it take?' },
    { id: 'experience', q: 'How should I prepare?' },
    { id: 'test', q: 'How does the screening test work?' },
    { id: 'response', q: 'How will I hear back?' },
    { id: 'outcomes', q: 'What will I get at the end?' },
    { id: 'lost', q: 'I lost my reference ID. What now?' },
  ],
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
