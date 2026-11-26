import { apiError, json } from "../_lib/server";
import { ApiError } from "../_lib/validation";
import { getMetArtwork, metFetch } from "../_lib/met";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const query = params.get("q")?.trim() || "";
    if (query.length < 2 || query.length > 100)
      throw new ApiError("Try a search between 2 and 100 characters.");
    const raw = params.get("offset") || "0";
    if (!/^\d+$/.test(raw) || Number(raw) > 10000)
      throw new ApiError("Choose a valid collection page.");
    const offset = Number(raw),
      limit = 24;
    const result = await metFetch<{
      total: number;
      objectIDs: number[] | null;
    }>(
      `/v1.1/search?hasImages=true&q=${encodeURIComponent(query)}&offset=${offset}&limit=${limit}`,
    );
    const ids = (result.objectIDs || []).slice(0, limit);
    const settled = await Promise.allSettled(ids.map(getMetArtwork));
    const artworks = settled.flatMap((r) =>
      r.status === "fulfilled" && r.value ? [r.value] : [],
    );
    if (ids.length && settled.every((r) => r.status === "rejected"))
      throw new ApiError(
        "The museum’s artwork records are temporarily unavailable. Please try again.",
        502,
      );
    return json({
      artworks,
      total: result.total,
      offset,
      nextOffset:
        offset + ids.length < result.total ? offset + ids.length : null,
    });
  } catch (error) {
    return apiError(error);
  }
}
