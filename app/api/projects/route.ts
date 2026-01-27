import { NextResponse } from 'next/server';

interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  pushed_at: string;
  owner: {
    login: string;
  };
}

export async function GET() {
  // Replace with your GitHub username
  const GITHUB_USERNAME = process.env.GITHUB_USERNAME || 'your-username';
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN; // Optional, for higher rate limits

  try {
    const headers: HeadersInit = {
      Accept: 'application/vnd.github.v3+json',
    };

    if (GITHUB_TOKEN) {
      headers.Authorization = `token ${GITHUB_TOKEN}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=20`,
      { headers }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch GitHub repos');
    }

    const repos: GitHubRepo[] = await response.json();

    const projects = repos
      .filter(repo => !repo.name.includes('portfolio') && !repo.name.includes('resume'))
      .map(repo => {
        const pushedDate = new Date(repo.pushed_at);
        const now = new Date();
        const daysAgo = Math.floor((now.getTime() - pushedDate.getTime()) / (1000 * 60 * 60 * 24));

        return {
          name: repo.name,
          description: repo.description || 'No description',
          url: repo.html_url,
          pushedAt: repo.pushed_at,
          daysAgo,
        };
      })
      .sort((a, b) => a.daysAgo - b.daysAgo) // Sort by most recent
      .slice(0, 9); // Limit to 9 projects

    return NextResponse.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json([], { status: 500 });
  }
}
