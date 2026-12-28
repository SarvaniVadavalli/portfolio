import { connection, NextResponse } from "next/server";
import githubSnapshotJson from "@/data/github-snapshot.json";
import { fetchGithubData, type GithubData } from "@/lib/github";

const CACHE_HEADERS = {
  "Cache-Control": "s-maxage=300, stale-while-revalidate=600",
};

/**
 * Serves normalized GitHub activity and contribution heatmap data with 5-minute edge caching.
 */
export async function GET() {
  try {
    await connection();
    const data = await fetchGithubData();
    return NextResponse.json(data, {
      status: 200,
      headers: CACHE_HEADERS,
    });
  } catch {
    const fallback: GithubData = {
      ...(githubSnapshotJson as GithubData),
      stale: true,
    };
    return NextResponse.json(fallback, {
      status: 200,
      headers: CACHE_HEADERS,
    });
  }
}
