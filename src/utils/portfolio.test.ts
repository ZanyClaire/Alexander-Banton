import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyActivitySeries,
  collectProjectCategories,
  computePortfolioMetrics,
  createSlugId,
  extractTechnologyTags,
  filterProjects,
  groupProjectsChronologically,
  resolveAssetUrl,
  sanitizeCustomCategories,
  sanitizeUrl,
  toStorageAssetUrl,
  validateCategoryName,
  validateInquiryInput,
  validateMilestoneInput,
  validateProjectInput,
  validateSettingsInput,
} from './portfolio';
import { SEED_PROJECTS } from '../data/seedProjects';
import { ViewEvent } from '../types/portfolio';

test('sanitizeUrl accepts https/http, internal asset paths, and valid base64 image data URIs, rejects javascript:', () => {
  assert.equal(sanitizeUrl('https://example.com/demo'), 'https://example.com/demo');
  assert.equal(sanitizeUrl('/src/assets/images/test.jpg'), '/src/assets/images/test.jpg');
  assert.equal(
    sanitizeUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='),
    'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  );
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('not a url'), '');
});

test('toStorageAssetUrl strips GitHub Pages base prefix while preserving external URLs and data URIs', () => {
  assert.equal(
    toStorageAssetUrl('/Alexander-Banton/src/assets/images/project_campus_sync.jpg'),
    '/src/assets/images/project_campus_sync.jpg'
  );
  assert.equal(
    toStorageAssetUrl('/src/assets/images/project_campus_sync.jpg'),
    '/src/assets/images/project_campus_sync.jpg'
  );
  assert.equal(
    toStorageAssetUrl('https://example.com/src/assets/images/pic.jpg'),
    'https://example.com/src/assets/images/pic.jpg'
  );
  assert.equal(
    toStorageAssetUrl('data:image/png;base64,abc123'),
    'data:image/png;base64,abc123'
  );
});

test('validateProjectInput rejects empty fields, bad URLs, oversized galleries, and invalid years', () => {
  const res = validateProjectInput({
    title: 'A',
    summary: 'Short',
    description: 'Too short',
    problem: '',
    solution: '',
    impact: '',
    category: 'Development',
    year: '25',
    role: 'X',
    liveUrl: 'javascript:void(0)',
    repoUrl: 'ftp://bad.host',
    imageUrl: 'javascript:alert(1)',
    galleryImages: ['https://a.com/1.png', 'https://a.com/2.png', 'https://a.com/3.png', 'https://a.com/4.png', 'https://a.com/5.png'],
    techStackText: '1,2,3,4,5,6,7,8,9',
    highlightsText: 'a\nb\nc\nd\ne\nf\ng',
    featured: false,
    published: true,
  });

  assert.equal(res.valid, false);
  assert.ok(res.errors.title);
  assert.ok(res.errors.summary);
  assert.ok(res.errors.description);
  assert.ok(res.errors.year);
  assert.ok(res.errors.role);
  assert.ok(res.errors.liveUrl);
  assert.ok(res.errors.repoUrl);
  assert.ok(res.errors.imageUrl);
  assert.ok(res.errors.galleryImages);
  assert.ok(res.errors.techStackText);
  assert.ok(res.errors.highlightsText);
});

test('validateProjectInput accepts valid project with case study fields and gallery images', () => {
  const res = validateProjectInput({
    title: '  GradePulse BSIT Portal ',
    summary: 'A responsive grade calculator and course roadmap built for BSIT students.',
    description:
      'Engineered a clean client-server student portal with semester GPA projections and mobile-first cards.',
    problem: 'Students calculated semester GPAs manually in error-prone sheets.',
    solution: 'Built a typed React GPA engine with instant syllabus tracking.',
    impact: 'Used by 120+ classmates across two academic terms.',
    category: 'Full-Stack',
    year: '2026',
    role: 'Lead Developer',
    liveUrl: 'https://gradepulse.example.com',
    repoUrl: 'https://github.com/ZanyClaire/gradepulse',
    imageUrl: '/src/assets/images/project_campus_sync_1796089216661.jpg',
    galleryImages: ['data:image/jpeg;base64,/9j/4AAQSkZJRg=='],
    techStackText: 'React, TypeScript, Tailwind CSS',
    highlightsText: 'Built responsive GPA planner\nIntegrated Firebase auth',
    featured: true,
    published: true,
  });

  assert.equal(res.valid, true);
  assert.equal(res.sanitized?.title, 'GradePulse BSIT Portal');
  assert.equal(res.sanitized?.problem, 'Students calculated semester GPAs manually in error-prone sheets.');
  assert.equal(res.sanitized?.galleryImages.length, 1);
  assert.deepEqual(res.sanitized?.techStack, ['React', 'TypeScript', 'Tailwind CSS']);
  assert.deepEqual(res.sanitized?.highlights, [
    'Built responsive GPA planner',
    'Integrated Firebase auth',
  ]);
});

test('validateMilestoneInput validates credentials and rejects unsafe URLs', () => {
  const bad = validateMilestoneInput({
    title: 'A',
    organization: 'B',
    period: '1',
    kind: 'Certification',
    description: 'short',
    credentialUrl: 'javascript:alert(1)',
    sortOrder: 10,
    published: true,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.credentialUrl);

  const ok = validateMilestoneInput({
    title: 'AWS Cloud Practitioner Foundations',
    organization: 'Amazon Web Services Training',
    period: '2026',
    kind: 'Certification',
    description: 'Verified fundamentals of cloud architecture, IAM security, and serverless compute.',
    credentialUrl: 'https://aws.amazon.com/certification',
    sortOrder: 50,
    published: true,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.sortOrder, 50);
});

test('validateSettingsInput enforces safe URLs and non-empty labels', () => {
  const bad = validateSettingsInput({
    resumeUrl: 'javascript:alert(1)',
    resumeLabel: 'X',
    availabilityText: 'A',
    githubUrl: 'not-a-url',
    linkedinUrl: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.resumeUrl);
  assert.ok(bad.errors.resumeLabel);
  assert.ok(bad.errors.githubUrl);

  const ok = validateSettingsInput({
    resumeUrl: 'https://drive.google.com/file/d/resume/view',
    resumeLabel: 'Download CV',
    availabilityText: 'Open for Internships',
    githubUrl: 'https://github.com/ZanyClaire',
    linkedinUrl: 'https://linkedin.com/in/alexanderbanton',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.resumeLabel, 'Download CV');
});

test('filterProjects respects category, search query, featured sort, and publishedOnly flag', () => {
  const draft = { ...SEED_PROJECTS[0], id: 'draft-1', published: false, title: 'Secret Draft' };
  const all = [draft, ...SEED_PROJECTS];

  const publicOnly = filterProjects(all, { category: 'All', searchQuery: '', publishedOnly: true });
  assert.equal(publicOnly.some((p) => p.id === 'draft-1'), false);
  assert.equal(publicOnly[0].featured, true);

  const designOnly = filterProjects(all, {
    category: 'UI/UX Design',
    searchQuery: 'finflow',
    publishedOnly: true,
  });
  assert.equal(designOnly.length, 1);
  assert.equal(designOnly[0].id, 'finflow-design-system');
});

test('computePortfolioMetrics calculates device shares, outbound CTR, and top project accurately', () => {
  const metrics = computePortfolioMetrics(SEED_PROJECTS, {
    totalViews: 200,
    desktopViews: 150,
    mobileViews: 50,
    projectOpens: 80,
    demoClicks: 30,
    repoClicks: 20,
    updatedAtMs: Date.now(),
  });

  assert.equal(metrics.desktopSharePct, 75);
  assert.equal(metrics.mobileSharePct, 25);
  assert.equal(metrics.totalOutboundClicks, 50);
  assert.equal(metrics.outboundCtrPct, 25);
  assert.equal(metrics.topProject?.id, 'campussync-academic-portal');
  assert.equal(metrics.publishedCount, SEED_PROJECTS.length);
});

test('buildDailyActivitySeries aggregates visits, opens, and clicks into exact 7-day buckets', () => {
  const anchor = Date.UTC(2026, 10, 30, 12, 0, 0);
  const events: ViewEvent[] = [
    {
      id: '1',
      eventType: 'portfolio_visit',
      projectId: '',
      projectTitle: 'Intro',
      deviceType: 'desktop',
      createdAtMs: anchor,
    },
    {
      id: '2',
      eventType: 'demo_click',
      projectId: 'p1',
      projectTitle: 'CampusSync',
      deviceType: 'mobile',
      createdAtMs: anchor - 1000 * 60 * 30,
    },
    {
      id: '3',
      eventType: 'project_open',
      projectId: 'p1',
      projectTitle: 'CampusSync',
      deviceType: 'desktop',
      createdAtMs: anchor - 2 * 24 * 60 * 60 * 1000,
    },
  ];

  const series = buildDailyActivitySeries(events, 7, anchor);
  assert.equal(series.length, 7);
  assert.equal(series[6].visits, 1);
  assert.equal(series[6].clicks, 1);
  assert.equal(series[6].total, 2);
  assert.equal(series[4].opens, 1);
});

test('validateInquiryInput rejects malformed email and accepts valid inquiry', () => {
  const bad = validateInquiryInput({
    senderName: 'A',
    senderEmail: 'invalid-email',
    subject: 'H',
    message: 'Short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.senderEmail);

  const ok = validateInquiryInput({
    senderName: 'Elena Cruz',
    senderEmail: 'elena@studio.ph',
    subject: 'Internship interview invitation',
    message: 'We saw your portfolio and would love to invite you for a frontend interview.',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.senderEmail, 'elena@studio.ph');
});

test('createSlugId generates valid Firestore document IDs matching pattern', () => {
  const id = createSlugId('proj', 'CampusSync Academic Hub 2026!');
  assert.match(id, /^[a-zA-Z0-9_-]{1,128}$/);
});

test('groupProjectsChronologically groups by year and reverses cleanly for oldest-first progression', () => {
  assert.deepEqual(groupProjectsChronologically([], 'newest'), []);

  const newest = groupProjectsChronologically(SEED_PROJECTS, 'newest');
  assert.deepEqual(
    newest.map((g) => g.year),
    ['2026', '2025']
  );
  assert.equal(newest[0].projects[0].id, 'campussync-academic-portal');
  assert.equal(newest[0].projects[1].id, 'finflow-design-system');

  const oldest = groupProjectsChronologically(SEED_PROJECTS, 'oldest');
  assert.deepEqual(
    oldest.map((g) => g.year),
    ['2025', '2026']
  );
  assert.equal(oldest[0].projects[0].id, 'civicroute-commuter-guide');
  assert.equal(oldest[0].projects[1].id, 'devtrack-issue-console');
  assert.equal(oldest[1].projects[0].id, 'finflow-design-system');
  assert.equal(oldest[1].projects[1].id, 'campussync-academic-portal');
});

test('extractTechnologyTags aggregates counts, weights, and excludes unpublished projects', () => {
  const draft = {
    ...SEED_PROJECTS[0],
    id: 'draft-rust',
    published: false,
    techStack: ['Rust', 'React'],
  };
  const tags = extractTechnologyTags([draft, ...SEED_PROJECTS], true);

  assert.equal(tags.some((t) => t.tag === 'Rust'), false);
  const reactTag = tags.find((t) => t.tag === 'React');
  assert.ok(reactTag);
  assert.equal(reactTag.count, 4);
  assert.equal(reactTag.weight, 'primary');

  const firebaseTag = tags.find((t) => t.tag === 'Firebase');
  assert.ok(firebaseTag);
  assert.equal(firebaseTag.count, 1);
  assert.equal(firebaseTag.weight, 'standard');
});

test('filterProjects filters accurately by exact technology tag combined with category', () => {
  const firebaseOnly = filterProjects(SEED_PROJECTS, {
    category: 'All',
    searchQuery: '',
    techTag: 'firebase',
    publishedOnly: true,
  });
  assert.equal(firebaseOnly.length, 1);
  assert.equal(firebaseOnly[0].id, 'campussync-academic-portal');

  const tailwindOnly = filterProjects(SEED_PROJECTS, {
    category: 'All',
    searchQuery: '',
    techTag: 'Tailwind CSS',
    publishedOnly: true,
  });
  assert.equal(tailwindOnly.length, 3);

  const combined = filterProjects(SEED_PROJECTS, {
    category: 'Mobile',
    searchQuery: '',
    techTag: 'Tailwind CSS',
    publishedOnly: true,
  });
  assert.equal(combined.length, 1);
  assert.equal(combined[0].id, 'civicroute-commuter-guide');
});

test('validateCategoryName normalizes valid custom categories and rejects invalid inputs', () => {
  const ai = validateCategoryName('  AI   &   ML  ');
  assert.equal(ai.valid, true);
  assert.equal(ai.normalized, 'AI & ML');

  const sys = validateCategoryName('C++ / Systems');
  assert.equal(sys.valid, true);
  assert.equal(sys.normalized, 'C++ / Systems');

  assert.equal(validateCategoryName('A').valid, false);
  assert.equal(validateCategoryName('X'.repeat(41)).valid, false);
  assert.equal(validateCategoryName('<script>alert(1)</script>').valid, false);
  assert.equal(validateCategoryName('---bad').valid, false);
});

test('validateProjectInput accepts custom categories and rejects invalid category strings', () => {
  const ok = validateProjectInput({
    title: 'VisionAid Classifier',
    summary: 'An on-device computer vision study tool built for BSIT research.',
    description: 'Uses lightweight image classification pipelines to identify hardware components.',
    problem: '',
    solution: '',
    impact: '',
    category: '  AI & ML  ',
    year: '2026',
    role: 'ML Developer',
    liveUrl: '',
    repoUrl: 'https://github.com/ZanyClaire/visionaid',
    imageUrl: '',
    galleryImages: [],
    techStackText: 'Python, TensorFlow, React',
    highlightsText: 'Trained lightweight model',
    featured: false,
    published: true,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.category, 'AI & ML');

  const bad = validateProjectInput({
    title: 'VisionAid Classifier',
    summary: 'An on-device computer vision study tool built for BSIT research.',
    description: 'Uses lightweight image classification pipelines to identify hardware components.',
    problem: '',
    solution: '',
    impact: '',
    category: '<bad>',
    year: '2026',
    role: 'ML Developer',
    liveUrl: '',
    repoUrl: '',
    imageUrl: '',
    galleryImages: [],
    techStackText: 'Python',
    highlightsText: '',
    featured: false,
    published: true,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.category);
});

test('collectProjectCategories and sanitizeCustomCategories merge defaults, custom items, and projects without case duplicates', () => {
  assert.deepEqual(
    sanitizeCustomCategories(['Development', 'AI & ML', 'ai & ml', 'Game Dev', '<invalid>']),
    ['AI & ML', 'Game Dev']
  );

  const customPublished = {
    ...SEED_PROJECTS[0],
    id: 'ai-pub',
    category: 'AI & ML',
    published: true,
  };
  const customDraft = {
    ...SEED_PROJECTS[0],
    id: 'iot-draft',
    category: 'IoT & Robotics',
    published: false,
  };

  const publicCats = collectProjectCategories([customPublished, customDraft, ...SEED_PROJECTS], [], true);
  assert.equal(publicCats.includes('AI & ML'), true);
  assert.equal(publicCats.includes('IoT & Robotics'), false);

  const studioCats = collectProjectCategories(
    [customPublished, customDraft, ...SEED_PROJECTS],
    ['Desktop App', 'ai & ml'],
    false
  );
  assert.equal(studioCats.includes('Desktop App'), true);
  assert.equal(studioCats.includes('AI & ML'), true);
  assert.equal(studioCats.includes('IoT & Robotics'), true);
  assert.equal(studioCats.filter((c) => c.toLowerCase() === 'ai & ml').length, 1);

  const filtered = filterProjects([customPublished, ...SEED_PROJECTS], {
    category: 'ai & ml',
    searchQuery: '',
    publishedOnly: true,
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'ai-pub');
});

test('resolveAssetUrl prefixes local assets for GitHub Pages subpath without altering external or data URLs', () => {
  assert.equal(
    resolveAssetUrl('/src/assets/images/portrait.jpg', '/'),
    '/src/assets/images/portrait.jpg'
  );
  assert.equal(
    resolveAssetUrl('/src/assets/images/portrait.jpg', '/Alexander-Banton/'),
    '/Alexander-Banton/src/assets/images/portrait.jpg'
  );
  assert.equal(
    resolveAssetUrl('/Alexander-Banton/src/assets/images/portrait.jpg', '/Alexander-Banton/'),
    '/Alexander-Banton/src/assets/images/portrait.jpg'
  );
  assert.equal(
    resolveAssetUrl('https://example.com/pic.png', '/Alexander-Banton/'),
    'https://example.com/pic.png'
  );
  assert.equal(
    resolveAssetUrl('data:image/jpeg;base64,/9j/4AAQ', '/Alexander-Banton/'),
    'data:image/jpeg;base64,/9j/4AAQ'
  );
});




