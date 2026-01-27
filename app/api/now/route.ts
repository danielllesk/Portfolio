import { NextResponse } from 'next/server';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

interface NowData {
  github: {
    status: 'active' | 'idle';
    lastCommit: string;
    dailySummary: string;
    quip: string;
  };
  letterboxd: {
    films: Array<{
      title: string;
      poster?: string;
    }>;
  };
  spotify: {
    playing: boolean;
    track?: string;
    artist?: string;
    albumArt?: string;
  };
  gym: {
    lastSession: string;
    streak: number;
    lastUpdate: string;
  };
  food: {
    wendys: string;
    tacoBell: string;
  };
}

// Use /tmp for serverless environments (Vercel), or data/ for local dev
const getDataFile = () => {
  const tmpPath = '/tmp/now.json';
  const localPath = join(process.cwd(), 'data', 'now.json');
  
  // In serverless, use /tmp; in local dev, use data/
  if (process.env.VERCEL || !existsSync(join(process.cwd(), 'data'))) {
    return tmpPath;
  }
  return localPath;
};

async function readData(): Promise<Partial<NowData>> {
  try {
    const dataFile = getDataFile();
    const data = await readFile(dataFile, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {};
  }
}

async function writeData(data: Partial<NowData>) {
  try {
    const dataFile = getDataFile();
    const dir = dataFile.startsWith('/tmp') ? '/tmp' : join(process.cwd(), 'data');
    
    if (!dataFile.startsWith('/tmp') && !existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
    
    await writeFile(dataFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing data:', error);
  }
}

function getDaysAgo(date: string): number {
  const then = new Date(date);
  const now = new Date();
  return Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDaysAgo(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

function getGitHubQuip(commitsToday: number, daysSinceCommit: number): string {
  if (commitsToday > 5) return 'Code goblin mode activated.';
  if (commitsToday > 0) return 'Making progress.';
  if (daysSinceCommit === 0) return 'Quiet day on GitHub.';
  if (daysSinceCommit === 1) return 'No commits today — apparently touching grass.';
  if (daysSinceCommit < 7) return 'Quiet week on GitHub.';
  return 'Taking a break from code.';
}

async function getGitHubData() {
  const GITHUB_USERNAME = process.env.GITHUB_USERNAME || 'your-username';
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

  try {
    const headers: HeadersInit = {
      Accept: 'application/vnd.github.v3+json',
    };

    if (GITHUB_TOKEN) {
      headers.Authorization = `token ${GITHUB_TOKEN}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`,
      { headers, next: { revalidate: 300 } }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch GitHub events');
    }

    const events = await response.json();
    const pushEvents = events.filter((e: any) => e.type === 'PushEvent');
    
    if (pushEvents.length === 0) {
      return {
        status: 'idle' as const,
        lastCommit: 'No recent commits',
        dailySummary: 'No commits today',
        quip: getGitHubQuip(0, 999),
      };
    }

    const lastEvent = pushEvents[0];
    const lastCommitDate = new Date(lastEvent.created_at);
    const daysSinceCommit = getDaysAgo(lastEvent.created_at);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const commitsToday = pushEvents.filter((e: any) => {
      const eventDate = new Date(e.created_at);
      return eventDate >= today;
    }).length;

    return {
      status: daysSinceCommit <= 1 ? 'active' : 'idle',
      lastCommit: formatDaysAgo(daysSinceCommit),
      dailySummary: commitsToday > 0 ? `${commitsToday} commit${commitsToday > 1 ? 's' : ''} today` : 'No commits today',
      quip: getGitHubQuip(commitsToday, daysSinceCommit),
    };
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    return {
      status: 'idle' as const,
      lastCommit: 'Unknown',
      dailySummary: 'Unable to fetch',
      quip: 'GitHub data unavailable',
    };
  }
}

async function getSpotifyData() {
  const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
  const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
  const SPOTIFY_REFRESH_TOKEN = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
    return {
      playing: false,
    };
  }

  try {
    // Get access token
    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: SPOTIFY_REFRESH_TOKEN,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to get Spotify token');
    }

    const { access_token } = await tokenResponse.json();

    // Get currently playing track
    const nowPlayingResponse = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
      next: { revalidate: 30 },
    });

    if (nowPlayingResponse.status === 204) {
      return { playing: false };
    }

    const data = await nowPlayingResponse.json();
    if (data.item) {
      return {
        playing: true,
        track: data.item.name,
        artist: data.item.artists.map((a: any) => a.name).join(', '),
        albumArt: data.item.album.images[0]?.url,
      };
    }

    return { playing: false };
  } catch (error) {
    console.error('Error fetching Spotify data:', error);
    return { playing: false };
  }
}

export async function GET() {
  const savedData = await readData();
  
  const [githubData, spotifyData] = await Promise.all([
    getGitHubData(),
    getSpotifyData(),
  ]);

  const defaultLetterboxd = [
    { title: 'Film 1' },
    { title: 'Film 2' },
    { title: 'Film 3' },
    { title: 'Film 4' },
  ];

  const defaultGym = {
    lastSession: 'Never',
    streak: 0,
    lastUpdate: new Date().toISOString(),
  };

  const defaultFood = {
    wendys: 'Never',
    tacoBell: 'Never',
  };

  const gymData = savedData.gym || defaultGym;
  const foodData = savedData.food || defaultFood;
  const letterboxdData = savedData.letterboxd || { films: defaultLetterboxd };

  const response: NowData = {
    github: githubData,
    letterboxd: letterboxdData,
    spotify: spotifyData,
    gym: {
      lastSession: formatDaysAgo(getDaysAgo(gymData.lastUpdate || new Date().toISOString())),
      streak: gymData.streak || 0,
    },
    food: {
      wendys: foodData.wendys || 'Never',
      tacoBell: foodData.tacoBell || 'Never',
    },
  };

  return NextResponse.json(response);
}

export async function POST(request: Request) {
  const body = await request.json();
  const savedData = await readData();

  if (body.action === 'gym') {
    const lastUpdate = savedData.gym?.lastUpdate;
    const lastUpdateDate = lastUpdate ? new Date(lastUpdate) : null;
    const now = new Date();
    
    // Check if last update was today
    const isToday = lastUpdateDate && 
      lastUpdateDate.getDate() === now.getDate() &&
      lastUpdateDate.getMonth() === now.getMonth() &&
      lastUpdateDate.getFullYear() === now.getFullYear();

    const newStreak = isToday 
      ? (savedData.gym?.streak || 0)
      : (savedData.gym?.streak || 0) + 1;

    savedData.gym = {
      lastSession: 'today',
      streak: newStreak,
      lastUpdate: now.toISOString(),
    };

    await writeData(savedData);
  }

  // Return updated data
  const [githubData, spotifyData] = await Promise.all([
    getGitHubData(),
    getSpotifyData(),
  ]);

  const response: NowData = {
    github: githubData,
    letterboxd: savedData.letterboxd || { films: [] },
    spotify: spotifyData,
    gym: {
      lastSession: 'today',
      streak: savedData.gym?.streak || 1,
    },
    food: savedData.food || { wendys: 'Never', tacoBell: 'Never' },
  };

  return NextResponse.json(response);
}
