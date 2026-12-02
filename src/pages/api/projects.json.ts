import type { APIRoute } from 'astro';
import { loadProjectsPayload } from '../../lib/projectsPayload';

export const GET: APIRoute = async () => {
  const payload = await loadProjectsPayload('schmug');
  return new Response(JSON.stringify(payload), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};

export const prerender = true;
