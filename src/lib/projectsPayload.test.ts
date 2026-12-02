import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadProjectsPayload } from './projectsPayload';

const LAST_GOOD = 'https://example.test/api/projects.json';

const repo = {
  name: 'clodcast',
  description: 'podcast',
  html_url: 'https://github.com/schmug/clodcast',
  homepage: null,
  language: 'Python',
  stargazers_count: 1,
  updated_at: '2026-12-01T00:00:00Z',
  fork: false,
  archived: false,
};

function respond(ok: boolean, body: unknown, status = ok ? 200 : 401) {
  return { ok, status, statusText: ok ? 'OK' : 'Unauthorized', json: async () => body };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('loadProjectsPayload', () => {
  it('builds from GitHub when GitHub answers', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respond(true, [repo]));
    vi.stubGlobal('fetch', fetchMock);
    const out = await loadProjectsPayload('schmug', LAST_GOOD);
    expect(out.repos.map((r) => r.name)).toEqual(['clodcast']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reuses the last deployed payload when GitHub returns 401', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const lastGood = { repos: [{ name: 'old' }], featured: [], fetchedAt: '2026-11-25T00:00:00Z' };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url === LAST_GOOD ? respond(true, lastGood) : respond(false, {}),
      ),
    );
    const out = await loadProjectsPayload('schmug', LAST_GOOD);
    expect(out.repos.map((r) => r.name)).toEqual(['old']);
    expect(out.fetchedAt).toBe('2026-11-25T00:00:00Z');
  });

  it('reuses the last deployed payload when GitHub returns zero repos', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const lastGood = { repos: [{ name: 'old' }], featured: [], fetchedAt: 'x' };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url === LAST_GOOD ? respond(true, lastGood) : respond(true, []),
      ),
    );
    const out = await loadProjectsPayload('schmug', LAST_GOOD);
    expect(out.repos).toHaveLength(1);
  });

  it('still fails the build when the fallback is also unusable (never ships blank, #27)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url === LAST_GOOD ? respond(true, { repos: [] }) : respond(false, {}),
      ),
    );
    await expect(loadProjectsPayload('schmug', LAST_GOOD)).rejects.toThrow(
      /401.*last-good fallback failed/,
    );
  });
});
