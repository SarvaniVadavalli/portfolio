import { connection, NextResponse } from "next/server";
import leetcodeSnapshotJson from "@/data/leetcode-snapshot.json";
import { fetchLeetcodeData, type LeetcodeData } from "@/lib/leetcode";

const CACHE_HEADERS = {
  "Cache-Control": "s-maxage=600, stale-while-revalidate=1200",
};

/**
 * Serves normalized LeetCode recent submissions, solved stats, and heatmap calendar with 10-minute edge caching.
 */
export async function GET() {
  try {
    await connection();
    const data = await fetchLeetcodeData();
    return NextResponse.json(data, {
      status: 200,
      headers: CACHE_HEADERS,
    });
  } catch {
    const fallback: LeetcodeData = {
      ...(leetcodeSnapshotJson as LeetcodeData),
      stale: true,
    };
    return NextResponse.json(fallback, {
      status: 200,
      headers: CACHE_HEADERS,
    });
  }
}
