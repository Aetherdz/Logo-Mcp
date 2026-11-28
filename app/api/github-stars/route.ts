import { NextResponse } from 'next/server';
import { resolveProjectRepo, resolveProjectRepoUrl } from '@/lib/seo';

interface StarSnapshot {
  configured: boolean;
  repo: string | null;
  url: string | null;
  stars: number | null;
  stargazers_count: number | null;
  forks: number | null;
  fetchedAt: string;
  live: boolean;
}

const CACHE_TTL_MS = 60_000;
let cachedSnapshot: { repo: string; data: StarSnapshot; expiresAt: number } | null = null;

export async function GET() {
  const projectRepo = resolveProjectRepo();
  const projectRepoUrl = resolveProjectRepoUrl();

  if (!projectRepo || !projectRepoUrl) {
    return NextResponse.json(
      {
        configured: false,
        repo: null,
        url: null,
        stars: null,
        stargazers_count: null,
        forks: null,
        fetchedAt: new Date().toISOString(),
        live: false,
      } satisfies StarSnapshot,
      {
        headers: {
          'Cache-Control': 'public, max-age=30',
        },
      }
    );
  }

  const now = Date.now();
  if (
    cachedSnapshot &&
    cachedSnapshot.repo === projectRepo &&
    cachedSnapshot.expiresAt > now
  ) {
    return NextResponse.json(cachedSnapshot.data, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(`https://api.github.com/repos/${projectRepo}`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'logos-apps-mcp-web/1.0',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`GitHub API responded with ${res.status}`);
    }

    const json = (await res.json()) as {
      stargazers_count?: unknown;
      forks_count?: unknown;
      html_url?: unknown;
    };

    const stars =
      typeof json.stargazers_count === 'number' && Number.isFinite(json.stargazers_count)
        ? json.stargazers_count
        : 0;
    const forks =
      typeof json.forks_count === 'number' && Number.isFinite(json.forks_count)
        ? json.forks_count
        : 0;

    const payload: StarSnapshot = {
      configured: true,
      repo: projectRepo,
      url: typeof json.html_url === 'string' ? json.html_url : projectRepoUrl,
      stars,
      stargazers_count: stars,
      forks,
      fetchedAt: new Date().toISOString(),
      live: true,
    };

    cachedSnapshot = {
      repo: projectRepo,
      data: payload,
      expiresAt: now + CACHE_TTL_MS,
    };

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch {
    if (cachedSnapshot && cachedSnapshot.repo === projectRepo) {
      return NextResponse.json(cachedSnapshot.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300',
        },
      });
    }

    return NextResponse.json(
      {
        configured: true,
        repo: projectRepo,
        url: projectRepoUrl,
        stars: null,
        stargazers_count: null,
        forks: null,
        fetchedAt: new Date().toISOString(),
        live: false,
      } satisfies StarSnapshot,
      {
        headers: {
          'Cache-Control': 'public, max-age=30',
        },
      }
    );
  } finally {
    clearTimeout(timer);
  }
}
