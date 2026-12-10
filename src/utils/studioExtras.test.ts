import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CommandItem,
  GitHubRepoRaw,
  extractGitHubUsername,
  filterCommandItems,
  formatRelativeGitHubDate,
  summarizeGitHubRepos,
} from './studioExtras';

test('extractGitHubUsername parses valid GitHub URLs and falls back safely', () => {
  assert.equal(extractGitHubUsername('https://github.com/ZanyClaire'), 'ZanyClaire');
  assert.equal(extractGitHubUsername('https://github.com/ZanyClaire/Alexander-Banton/'), 'ZanyClaire');
  assert.equal(extractGitHubUsername('github.com/AlexDev-PH?tab=repositories'), 'AlexDev-PH');
  assert.equal(extractGitHubUsername('https://example.com/not-github'), 'ZanyClaire');
  assert.equal(extractGitHubUsername(''), 'ZanyClaire');
});

test('summarizeGitHubRepos prioritizes non-fork active repos sorted by push date and counts stars', () => {
  const repos: GitHubRepoRaw[] = [
    {
      id: 1,
      name: 'old-repo',
      description: 'Older build',
      html_url: 'https://github.com/ZanyClaire/old-repo',
      language: 'TypeScript',
      stargazers_count: 3,
      forks_count: 1,
      fork: false,
      archived: false,
      pushed_at: '2025-10-01T00:00:00Z',
    },
    {
      id: 2,
      name: 'forked-lib',
      description: 'Forked library',
      html_url: 'https://github.com/ZanyClaire/forked-lib',
      language: 'JavaScript',
      stargazers_count: 10,
      forks_count: 0,
      fork: true,
      archived: false,
      pushed_at: '2026-03-01T00:00:00Z',
    },
    {
      id: 3,
      name: 'Alexander-Banton',
      description: 'AGB SOFTWARE portfolio',
      html_url: 'https://github.com/ZanyClaire/Alexander-Banton',
      language: 'TypeScript',
      stargazers_count: 5,
      forks_count: 0,
      fork: false,
      archived: false,
      pushed_at: '2026-04-01T00:00:00Z',
    },
    {
      id: 4,
      name: 'archived-test',
      description: 'Archived',
      html_url: 'https://github.com/ZanyClaire/archived-test',
      language: 'Python',
      stargazers_count: 1,
      forks_count: 0,
      fork: false,
      archived: true,
      pushed_at: '2026-04-05T00:00:00Z',
    },
  ];

  const summary = summarizeGitHubRepos(repos, 4);
  assert.equal(summary.repos.length, 2);
  assert.equal(summary.repos[0].name, 'Alexander-Banton');
  assert.equal(summary.repos[1].name, 'old-repo');
  assert.equal(summary.totalStars, 19);
  assert.deepEqual(summary.topLanguages, ['TypeScript']);
});

test('formatRelativeGitHubDate formats today, recent days, and older dates cleanly', () => {
  const now = new Date('2026-04-10T12:00:00Z').getTime();
  assert.equal(formatRelativeGitHubDate('2026-04-10T02:00:00Z', now), 'Updated today');
  assert.equal(formatRelativeGitHubDate('2026-04-09T10:00:00Z', now), 'Updated yesterday');
  assert.equal(formatRelativeGitHubDate('2026-04-05T10:00:00Z', now), 'Updated 5d ago');
  assert.equal(formatRelativeGitHubDate('2025-11-12T10:00:00Z', now), 'Updated Nov 2025');
  assert.equal(formatRelativeGitHubDate('not-a-date', now), 'Recently');
});

test('filterCommandItems matches multi-term queries across title, subtitle, group, and keywords', () => {
  const items: CommandItem[] = [
    {
      id: 'proj-1',
      group: 'Projects',
      title: 'CampusSync Academic Hub',
      subtitle: 'Full-Stack · 2026',
      keywords: ['react', 'firebase', 'typescript'],
    },
    {
      id: 'act-cv',
      group: 'Actions',
      title: 'Open CV / Resume Preview',
      subtitle: 'Print or save formal PDF',
      keywords: ['resume', 'download', 'pdf'],
    },
  ];

  assert.equal(filterCommandItems(items, '').length, 2);
  assert.equal(filterCommandItems(items, 'campus firebase').length, 1);
  assert.equal(filterCommandItems(items, 'campus firebase')[0].id, 'proj-1');
  assert.equal(filterCommandItems(items, 'pdf').length, 1);
  assert.equal(filterCommandItems(items, 'pdf')[0].id, 'act-cv');
  assert.equal(filterCommandItems(items, 'nonexistent').length, 0);
});
