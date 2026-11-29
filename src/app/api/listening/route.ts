import { NextResponse } from "next/server";
import { getLikedSongs, getNowPlaying, spotifyConfigured, timeAgo } from "@/lib/spotify";

// How many liked songs the home page shows.
const HOME_LIKED_COUNT = 3;

export interface ListeningPayload {
  nowPlaying: Awaited<ReturnType<typeof getNowPlaying>>;
  liked: Awaited<ReturnType<typeof getLikedSongs>>;
  playedLabel?: string;
}

/**
 * The home page's Spotify bits, loaded by the browser after the page is showing.
 *
 * Fetching Spotify while rendering made the home page dynamic: it was rebuilt on every visit and
 * every navigation to it waited on Spotify. Serving it from here lets the page itself be cached.
 * The CDN keeps each response for 30 seconds and serves a stale copy while it refreshes.
 */
export async function GET() {
  if (!spotifyConfigured) return NextResponse.json(null, { status: 404 });

  const [nowPlaying, liked] = await Promise.all([getNowPlaying(), getLikedSongs(HOME_LIKED_COUNT)]);
  const payload: ListeningPayload = {
    nowPlaying,
    liked,
    playedLabel: nowPlaying?.playedAt ? timeAgo(nowPlaying.playedAt) : undefined,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300" },
  });
}
