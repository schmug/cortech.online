import { buildFeaturedRepos, fetchAllRepos, type Repo } from './github';
import type { FeaturedRepo } from '../apps/featuredRepos';

export const LIVE_PROJECTS_URL = 'https://cortech.online/api/projects.json';

export type ProjectsJson = {
  repos: Pick<
    Repo,
    | 'name'
    | 'description'
    | 'html_url'
    | 'homepage'
    | 'language'
    | 'stargazers_count'
    | 'updated_at'
    | 'topics'
  >[];
  featured: FeaturedRepo[];
  fetchedAt: string;
};

export async function buildFromGitHub(username: string): Promise<ProjectsJson> {
  const all = await fetchAllRepos(username);
  // An empty list means GitHub's unauthenticated rate limit (or zero public
  // repos); shipping it would blank the desktop. See issue #27.
  if (all.length === 0) {
    throw new Error(
      'fetchAllRepos returned 0 repos — refusing to ship a blank /api/projects.json. ' +
        'Set GITHUB_TOKEN to lift the unauthenticated 60/hr rate limit.',
    );
  }
  const repos = all
    .filter((r) => !r.fork && !r.archived)
    .map((r) => ({
      name: r.name,
      description: r.description,
      html_url: r.html_url,
      homepage: r.homepage,
      language: r.language,
      stargazers_count: r.stargazers_count,
      updated_at: r.updated_at,
      topics: r.topics,
    }));
  return { repos, featured: buildFeaturedRepos(all), fetchedAt: new Date().toISOString() };
}

async function fetchLastGood(url: string): Promise<ProjectsJson> {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const body = (await res.json()) as Partial<ProjectsJson>;
  if (!Array.isArray(body.repos) || body.repos.length === 0) {
    throw new Error(`${url} has no repos`);
  }
  return {
    repos: body.repos,
    featured: Array.isArray(body.featured) ? body.featured : [],
    fetchedAt: typeof body.fetchedAt === 'string' ? body.fetchedAt : new Date(0).toISOString(),
  };
}

// The whole site (including the podcast RSS feeds) is one static build, so a
// GitHub outage or an expired GITHUB_TOKEN used to fail every deploy and
// freeze the podcast feeds until someone noticed (Nov 26 – Dec 2 2026). On a
// GitHub failure, reuse the payload the live site is already serving. Only if
// that is also unavailable does the build fail, which still never ships a
// blank desktop (#27).
export async function loadProjectsPayload(
  username: string,
  lastGoodUrl: string = LIVE_PROJECTS_URL,
): Promise<ProjectsJson> {
  try {
    return await buildFromGitHub(username);
  } catch (githubErr) {
    const reason = githubErr instanceof Error ? githubErr.message : String(githubErr);
    try {
      const payload = await fetchLastGood(lastGoodUrl);
      console.warn(
        `[projects] GitHub fetch failed (${reason}); reusing last deployed ${lastGoodUrl} ` +
          `from ${payload.fetchedAt}. Fix GITHUB_TOKEN to refresh it.`,
      );
      return payload;
    } catch (fallbackErr) {
      const why = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
      throw new Error(`${reason} — and the last-good fallback failed too: ${why}`);
    }
  }
}

const memo = new Map<string, Promise<ProjectsJson>>();

// /api/projects.json, /projects and /rss.xml all prerender in one build; share
// one GitHub call (and one fallback) between them so they can't disagree and
// so a single bad token can't fail the build from a page we forgot to guard.
export function loadProjectsPayloadOnce(username: string): Promise<ProjectsJson> {
  let p = memo.get(username);
  if (!p) {
    p = loadProjectsPayload(username);
    memo.set(username, p);
  }
  return p;
}

export async function loadOriginalRepos(username: string): Promise<ProjectsJson['repos']> {
  return (await loadProjectsPayloadOnce(username)).repos;
}
