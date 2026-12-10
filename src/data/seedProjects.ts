import {
  AnalyticsSummary,
  Inquiry,
  Milestone,
  PortfolioSettings,
  Project,
  ViewEvent,
} from '../types/portfolio';

export const OWNER_EMAIL = 'alexanderbanton850@gmail.com';

const ASSET_BASE =
  ((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/').replace(/\/$/, '');
const asset = (p: string) => `${ASSET_BASE}${p}`;

export const PROFILE = {
  brandName: 'AGB SOFTWARE',
  brandMark: 'AGB',
  brandSuffix: 'SOFTWARE',
  brandTagline: 'Independent Software Engineering & Interface Design Studio',
  fullName: 'Alexander G. Banton',
  legalFullName: 'Alexander Gabayeron Banton',
  shortName: 'Alexander Banton',
  program: 'BSIT Student',
  degreeFull: 'Bachelor of Science in Information Technology',
  roleTitle: 'Founder & Full-Stack Freelance Developer',
  location: 'Philippines · Available for Freelance & Remote Projects',
  email: OWNER_EMAIL,
  githubUrl: 'https://github.com/ZanyClaire',
  linkedinUrl: 'https://www.linkedin.com/in/alexander-banton-346314322',
  formalPortraitUrl: asset('/src/assets/images/alexander_formal_portrait_v2_1796092782281.jpg'),
  cinemaHeroUrl: asset('/src/assets/images/alexander_cinema_hero_angle_1796093423285.jpg'),
  cinemaFrontUrl: asset('/src/assets/images/alexander_cinema_front_depth_1796093422943.jpg'),
  cinemaVideoWebmUrl: asset('/assets/video/hero-cinema-bg.webm'),
  cinemaVideoMp4Url: asset('/assets/video/hero-cinema-bg.mp4'),
  cinemaVideoPosterUrl: asset('/assets/video/hero-cinema-bg-poster.jpg'),
  originalPortraitUrl: asset('/assets/aistudio/e81d5e70-ed2c-43fc-b9ef-09c3ecc5f187_20e4089e.jpg'),
  headline: 'Software Developer',
  heroStatement: 'Great software should feel effortless.',
  introLead:
    'Founder of AGB SOFTWARE — designing high-converting interfaces and engineering fast, dependable full-stack web applications for startups and growing businesses.',
  aboutBio:
    'AGB SOFTWARE is my personal engineering studio and software brand (Alexander G. Banton). Across my BSIT coursework and independent builds, I combine clear visual architecture with maintainable TypeScript engineering for fast interaction, accessible contrast, and reliable cloud data flow.',
};

export const DEFAULT_PORTFOLIO_SETTINGS: PortfolioSettings = {
  resumeUrl: '',
  resumeLabel: 'Download CV',
  availabilityText: 'Open for Freelance',
  githubUrl: PROFILE.githubUrl,
  linkedinUrl: PROFILE.linkedinUrl,
  customCategories: [],
  updatedAtMs: Date.now(),
};

export const HERO_DISCIPLINES = [
  { index: '01', label: 'Interface Design' },
  { index: '02', label: 'Frontend Engineering' },
  { index: '03', label: 'Full-Stack Systems' },
  { index: '04', label: 'Responsive Web' },
] as const;

export const WORKFLOW_STEPS = [
  {
    index: '01',
    title: 'Discovery & System Architecture',
    duration: 'Phase 1',
    detail:
      'Mapping user journeys, data models, and accessible information hierarchy before writing code.',
    offsetClass: 'lg:ml-0',
  },
  {
    index: '02',
    title: 'Interface & Visual Direction',
    duration: 'Phase 2',
    detail:
      'Crafting high-contrast typography, layout rhythm, and responsive desktop/mobile prototypes.',
    offsetClass: 'lg:ml-14',
  },
  {
    index: '03',
    title: 'Full-Stack Implementation',
    duration: 'Phase 3',
    detail:
      'Building modular React & TypeScript interfaces backed by secure cloud databases and APIs.',
    offsetClass: 'lg:ml-28',
  },
  {
    index: '04',
    title: 'Testing, Motion & Launch',
    duration: 'Phase 4',
    detail:
      'Refining 60fps transitions, verifying cross-device responsiveness, and shipping to production.',
    offsetClass: 'lg:ml-40',
  },
] as const;

export interface CoverPreset {
  id: string;
  label: string;
  url: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'campus-sync',
    label: 'Web Dashboard Mockup',
    url: asset('/src/assets/images/project_campus_sync_1796089216661.jpg'),
  },
  {
    id: 'finflow-ui',
    label: 'Mobile UI Showcase',
    url: asset('/src/assets/images/project_finflow_ui_1796089217234.jpg'),
  },
  {
    id: 'devtrack-cloud',
    label: 'Engineering Monitor',
    url: asset('/src/assets/images/project_devtrack_cloud_1796089217565.jpg'),
  },
  {
    id: 'civic-transit',
    label: 'Tablet App Presentation',
    url: asset('/src/assets/images/project_civic_transit_1796089220682.jpg'),
  },
  {
    id: 'typographic',
    label: 'Editorial Typographic Cover (No Image)',
    url: '',
  },
];

export const SKILL_GROUPS = [
  {
    group: 'Languages',
    items: 'TypeScript · JavaScript · Java · Python · SQL · HTML5 / CSS3',
  },
  {
    group: 'Frontend & UI',
    items: 'React · Vite · Tailwind CSS · Motion · Figma · Responsive Systems',
  },
  {
    group: 'Backend & Data',
    items: 'Node.js · Express · Firebase Firestore · Firebase Auth · MySQL · Git',
  },
  {
    group: 'BSIT Core Focus',
    items:
      'Software Engineering · Systems Integration · Human-Computer Interaction · Database Management',
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'campussync-academic-portal',
    title: 'CampusSync Academic Hub',
    summary:
      'A unified student scheduling, course tracker, and deadline coordination platform engineered for BSIT cohorts across desktop and mobile devices.',
    description:
      'CampusSync streamlines how university students organize lecture schedules, lab submissions, and group project milestones. Built with a responsive split-pane calendar and cloud synchronization, it replaces scattered spreadsheets with a calm, high-contrast academic workspace.',
    problem:
      'Classmates tracked lab deadlines, room changes, and group deliverables across disconnected chat threads and spreadsheets, causing missed handoffs before project defenses.',
    solution:
      'Engineered a single real-time React + Firebase workspace with conflict-aware weekly grids, role-based class representative controls, and instant mobile offline caching.',
    impact:
      'Adopted across study teams for smoother sprint planning, cutting schedule coordination friction and keeping 100% of milestone handoffs visible on both phones and laptops.',
    category: 'Full-Stack',
    year: '2026',
    role: 'Lead Full-Stack Developer',
    liveUrl: '',
    repoUrl: 'https://github.com/ZanyClaire/campussync-hub',
    imageUrl: asset('/src/assets/images/project_campus_sync_1796089216661.jpg'),
    galleryImages: [
      asset('/src/assets/images/project_devtrack_cloud_1796089217565.jpg'),
      asset('/src/assets/images/project_civic_transit_1796089220682.jpg'),
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Node.js'],
    highlights: [
      'Designed responsive weekly schedule grid with conflict detection and keyboard navigation',
      'Implemented role-based access for class representatives and student members',
      'Optimized bundle and rendering performance for smooth 60fps mobile scrolling',
    ],
    featured: true,
    published: true,
    views: 148,
    demoClicks: 46,
    repoClicks: 31,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2026, 8, 12),
    updatedAtMs: Date.UTC(2026, 9, 4),
    isSeed: true,
  },
  {
    id: 'finflow-design-system',
    title: 'FinFlow Mobile Design System',
    summary:
      'An accessible personal finance and student allowance tracking interface system with tabular data visualizations and dark-mode parity.',
    description:
      'FinFlow began as a Human-Computer Interaction study on how college students monitor daily expenses. The project pairs a strict 4.5:1 contrast token library with crisp category breakdowns, monthly spending curves, and zero-clutter transaction entry flows.',
    problem:
      'Existing student budget apps crowded tiny phone screens with complex charts and low-contrast labels, making quick daily expense logging tedious.',
    solution:
      'Architected a 42-component token-driven UI system featuring tabular numeric alignment, thumb-zone input drawers, and WCAG AA verified light/dark parity.',
    impact:
      'Validated in usability sessions with 18 BSIT peers, achieving faster under-5-second expense logging and high visual clarity ratings.',
    category: 'UI/UX Design',
    year: '2026',
    role: 'Product Designer & UI Engineer',
    liveUrl: '',
    repoUrl: 'https://github.com/ZanyClaire/finflow-system',
    imageUrl: asset('/src/assets/images/project_finflow_ui_1796089217234.jpg'),
    galleryImages: [asset('/src/assets/images/project_campus_sync_1796089216661.jpg')],
    techStack: ['Figma', 'React', 'Tailwind CSS', 'Design Tokens'],
    highlights: [
      'Created 42 modular interface components with verified WCAG AA contrast ratios',
      'Built interactive mobile prototypes tested with 18 BSIT classmates',
      'Aligned numeric balance displays using strict tabular typography',
    ],
    featured: false,
    published: true,
    views: 112,
    demoClicks: 34,
    repoClicks: 22,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2026, 6, 20),
    updatedAtMs: Date.UTC(2026, 7, 15),
    isSeed: true,
  },
  {
    id: 'devtrack-issue-console',
    title: 'DevTrack Issue & API Workspace',
    summary:
      'A structured engineering triage console for student capstone teams to track sprint bugs, pull requests, and endpoint uptime.',
    description:
      'Built for software engineering capstone collaboration, DevTrack combines a keyboard-friendly issue triage table with live endpoint latency charts. Teams can assign priorities, inspect error payloads, and ship weekly milestone reports cleanly.',
    problem:
      'Student engineering teams lacked a lightweight bug & API health console that stayed readable without enterprise configuration overhead.',
    solution:
      'Built a TypeScript + Express workspace with instant multi-filter triage views, strict REST payload schemas, and live response-time telemetry cards.',
    impact:
      'Streamlined sprint triage across a 5-developer build team and surfaced regression payloads immediately during integration testing.',
    category: 'Development',
    year: '2025',
    role: 'Frontend & Systems Developer',
    liveUrl: '',
    repoUrl: 'https://github.com/ZanyClaire/devtrack-console',
    imageUrl: asset('/src/assets/images/project_devtrack_cloud_1796089217565.jpg'),
    galleryImages: [asset('/src/assets/images/project_finflow_ui_1796089217234.jpg')],
    techStack: ['TypeScript', 'React', 'Express', 'REST API', 'SQL'],
    highlights: [
      'Engineered instant multi-filter triage tables handling 1,000+ ticket rows cleanly',
      'Built modular REST endpoints with strict payload validation and error boundaries',
      'Reduced capstone bug turnaround time across a 5-developer team',
    ],
    featured: false,
    published: true,
    views: 94,
    demoClicks: 25,
    repoClicks: 29,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2025, 10, 8),
    updatedAtMs: Date.UTC(2026, 1, 18),
    isSeed: true,
  },
  {
    id: 'civicroute-commuter-guide',
    title: 'CivicRoute Commuter Directory',
    summary:
      'A tablet- and mobile-first local transit planner and campus directory designed for fast route lookup on low-bandwidth connections.',
    description:
      'CivicRoute helps daily commuters and incoming freshmen locate local transit corridors, fare estimates, and civic offices. Designed with lightweight vector route layouts and offline-friendly caching for dependable field use.',
    problem:
      'New students and daily commuters struggled with slow, ad-heavy map pages when checking local jeepney/bus transfers on spotty mobile data.',
    solution:
      'Crafted a mobile-first progressive web app with cached corridor directories, one-handed 44px touch cards, and clear fare-estimate breakdowns.',
    impact:
      'Delivered sub-second route lookups on throttled 3G connections with responsive parity across phone, tablet, and desktop screens.',
    category: 'Mobile',
    year: '2025',
    role: 'UI Designer & Web Developer',
    liveUrl: '',
    repoUrl: 'https://github.com/ZanyClaire/civicroute',
    imageUrl: asset('/src/assets/images/project_civic_transit_1796089220682.jpg'),
    galleryImages: [asset('/src/assets/images/project_finflow_ui_1796089217234.jpg')],
    techStack: ['React', 'TypeScript', 'PWA', 'Tailwind CSS'],
    highlights: [
      'Designed touch-first route cards with >= 44px tap targets for one-handed use',
      'Structured clear step-by-step departure schedules and transfer guides',
      'Lightweight responsive shell verified across desktop, tablet, and mobile viewports',
    ],
    featured: false,
    published: true,
    views: 76,
    demoClicks: 19,
    repoClicks: 14,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2025, 7, 14),
    updatedAtMs: Date.UTC(2025, 9, 2),
    isSeed: true,
  },
];

export const SEED_MILESTONES: Milestone[] = [
  {
    id: 'ms-bsit-degree',
    title: 'Bachelor of Science in Information Technology (BSIT)',
    organization: 'College of Computing & Information Sciences',
    period: 'Present',
    kind: 'Education',
    description:
      'Focusing on Software Engineering, Human-Computer Interaction, Database Management Systems, and Full-Stack Web Architecture.',
    credentialUrl: '',
    sortOrder: 40,
    published: true,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2025, 5, 1),
    updatedAtMs: Date.UTC(2026, 8, 1),
    isSeed: true,
  },
  {
    id: 'ms-responsive-web-cert',
    title: 'Responsive Web Design & Modern Frontend Engineering',
    organization: 'freeCodeCamp Developer Curriculum',
    period: '2026',
    kind: 'Certification',
    description:
      'Completed hands-on accessibility, CSS Grid/Flexbox architecture, semantic HTML, and component-driven JavaScript/TypeScript builds.',
    credentialUrl: 'https://www.freecodecamp.org',
    sortOrder: 30,
    published: true,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2026, 2, 14),
    updatedAtMs: Date.UTC(2026, 2, 14),
    isSeed: true,
  },
  {
    id: 'ms-cloud-db-cert',
    title: 'Cloud Databases, Security Rules & Systems Integration',
    organization: 'Google Developer Student Workshop',
    period: '2026',
    kind: 'Certification',
    description:
      'Applied authentication flows, schema-validated Firestore data modeling, and real-time analytics engineering for production web apps.',
    credentialUrl: '',
    sortOrder: 20,
    published: true,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2026, 5, 22),
    updatedAtMs: Date.UTC(2026, 5, 22),
    isSeed: true,
  },
  {
    id: 'ms-ui-showcase-honor',
    title: 'Best Interface Architecture — Student Systems Showcase',
    organization: 'BSIT Software Engineering Colloquium',
    period: '2025',
    kind: 'Achievement',
    description:
      'Recognized for accessible visual hierarchy, responsive desktop/mobile execution, and clean TypeScript system architecture.',
    credentialUrl: '',
    sortOrder: 10,
    published: true,
    ownerId: 'seed-owner',
    createdAtMs: Date.UTC(2025, 10, 18),
    updatedAtMs: Date.UTC(2025, 10, 18),
    isSeed: true,
  },
];

export const INITIAL_ANALYTICS: AnalyticsSummary = {
  totalViews: 430,
  desktopViews: 268,
  mobileViews: 162,
  projectOpens: 184,
  demoClicks: 124,
  repoClicks: 96,
  updatedAtMs: Date.now(),
};

function daysAgoMs(daysAgo: number, hourOffset = 0): number {
  const now = Date.now();
  return now - daysAgo * 24 * 60 * 60 * 1000 - hourOffset * 60 * 60 * 1000;
}

export const SEED_VIEW_EVENTS: ViewEvent[] = [
  {
    id: 'evt-seed-1',
    eventType: 'demo_click',
    projectId: 'campussync-academic-portal',
    projectTitle: 'CampusSync Academic Hub',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(0, 1),
  },
  {
    id: 'evt-seed-2',
    eventType: 'project_open',
    projectId: 'campussync-academic-portal',
    projectTitle: 'CampusSync Academic Hub',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(0, 2),
  },
  {
    id: 'evt-seed-3',
    eventType: 'portfolio_visit',
    projectId: '',
    projectTitle: 'Portfolio Intro',
    deviceType: 'mobile',
    createdAtMs: daysAgoMs(0, 4),
  },
  {
    id: 'evt-seed-4',
    eventType: 'repo_click',
    projectId: 'devtrack-issue-console',
    projectTitle: 'DevTrack Issue & API Workspace',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(1, 2),
  },
  {
    id: 'evt-seed-5',
    eventType: 'project_open',
    projectId: 'finflow-design-system',
    projectTitle: 'FinFlow Mobile Design System',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(1, 5),
  },
  {
    id: 'evt-seed-6',
    eventType: 'portfolio_visit',
    projectId: '',
    projectTitle: 'Portfolio Intro',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(2, 3),
  },
  {
    id: 'evt-seed-7',
    eventType: 'demo_click',
    projectId: 'finflow-design-system',
    projectTitle: 'FinFlow Mobile Design System',
    deviceType: 'mobile',
    createdAtMs: daysAgoMs(2, 6),
  },
  {
    id: 'evt-seed-8',
    eventType: 'portfolio_visit',
    projectId: '',
    projectTitle: 'Portfolio Intro',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(3, 2),
  },
  {
    id: 'evt-seed-9',
    eventType: 'project_open',
    projectId: 'civicroute-commuter-guide',
    projectTitle: 'CivicRoute Commuter Directory',
    deviceType: 'mobile',
    createdAtMs: daysAgoMs(4, 3),
  },
  {
    id: 'evt-seed-10',
    eventType: 'portfolio_visit',
    projectId: '',
    projectTitle: 'Portfolio Intro',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(5, 4),
  },
  {
    id: 'evt-seed-11',
    eventType: 'repo_click',
    projectId: 'campussync-academic-portal',
    projectTitle: 'CampusSync Academic Hub',
    deviceType: 'desktop',
    createdAtMs: daysAgoMs(5, 6),
  },
  {
    id: 'evt-seed-12',
    eventType: 'portfolio_visit',
    projectId: '',
    projectTitle: 'Portfolio Intro',
    deviceType: 'mobile',
    createdAtMs: daysAgoMs(6, 2),
  },
];

export const SEED_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-seed-1',
    senderName: 'Mikaela Santos',
    senderEmail: 'mikaela.santos@techguild.ph',
    subject: 'Frontend Internship Opportunity (Summer 2027)',
    message:
      'Hi Alexander, we reviewed your CampusSync and FinFlow case studies and would love to discuss a student software developer internship with our product engineering team.',
    status: 'unread',
    createdAtMs: Date.UTC(2026, 10, 28, 9, 30),
  },
];
