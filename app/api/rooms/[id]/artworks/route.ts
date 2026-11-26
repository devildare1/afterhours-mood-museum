import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { savedArtworks } from "@/db/schema";
import { apiError, authenticated, json, ownedRoom } from "../../../_lib/server";
import { ApiError, parseArtwork, readBody } from "../../../_lib/validation";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
export async function POST(request: Request, context: Context) {
  try {
    const user = await authenticated();
    const { id } = await context.params;
    await ownedRoom(id, user.userId);
    const data = parseArtwork(await readBody(request));
    const db = getDb();
    const previous = await db
      .select()
      .from(savedArtworks)
      .where(
        and(
          eq(savedArtworks.roomId, id),
          eq(savedArtworks.objectId, data.objectId),
        ),
      )
      .limit(1);
    if (previous.length)
      throw new ApiError("This artwork already lives in this room.", 409);
    const count = await db
      .select({ id: savedArtworks.id })
      .from(savedArtworks)
      .where(eq(savedArtworks.roomId, id))
      .limit(101);
    if (count.length >= 100)
      throw new ApiError("A room can hold up to 100 artworks.");
    const artwork = {
      id: crypto.randomUUID(),
      roomId: id,
      ...data,
      addedAt: new Date().toISOString(),
    };
    const inserted = await db
      .insert(savedArtworks)
      .values(artwork)
      .onConflictDoNothing()
      .returning({ id: savedArtworks.id });
    if (!inserted.length)
      throw new ApiError("This artwork already lives in this room.", 409);
    const { roomId: _room, ...publicArtwork } = artwork;
    return json({ artwork: publicArtwork }, 201);
  } catch (error) {
    return apiError(error);
  }
}
