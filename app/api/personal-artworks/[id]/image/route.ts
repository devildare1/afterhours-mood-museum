import { env } from "cloudflare:workers";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rooms, savedArtworks } from "@/db/schema";
import { apiError, authenticated } from "../../../_lib/server";
import { ApiError } from "../../../_lib/validation";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await authenticated(),
      { id } = await context.params;
    const [record] = await getDb()
      .select({ id: savedArtworks.id })
      .from(savedArtworks)
      .innerJoin(rooms, eq(rooms.id, savedArtworks.roomId))
      .where(and(eq(savedArtworks.fileId, id), eq(rooms.userId, user.userId)))
      .limit(1);
    if (!record) throw new ApiError("This artwork could not be found.", 404);
    const object = await env.BUCKET?.get(`artworks/${id}`);
    if (!object) throw new ApiError("This image could not be found.", 404);
    return new Response(object.body, {
      headers: {
        "Content-Type":
          object.httpMetadata?.contentType || "application/octet-stream",
        "Cache-Control": "private, no-store",
        Vary: "Cookie",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
