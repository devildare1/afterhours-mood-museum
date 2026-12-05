import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rooms, savedArtworks } from "@/db/schema";
import { apiError, authenticated, json, ownedRoom } from "../../../_lib/server";
import { ApiError, parseArtwork, readBody } from "../../../_lib/validation";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
export async function POST(request: Request, context: Context) {
  try {
    const user = await authenticated();
    const { id } = await context.params;
    await ownedRoom(id, user.userId);
    const body = await readBody(request);
    const db = getDb();
    let data;
    if (typeof body.personalArtworkId === "string") {
      const [original] = await db
        .select({ art: savedArtworks })
        .from(savedArtworks)
        .innerJoin(rooms, eq(rooms.id, savedArtworks.roomId))
        .where(
          and(
            eq(savedArtworks.id, body.personalArtworkId),
            eq(savedArtworks.source, "personal"),
            eq(rooms.userId, user.userId),
          ),
        )
        .limit(1);
      if (!original)
        throw new ApiError("This personal artwork could not be found.", 404);
      const {
        id: _id,
        roomId: _room,
        addedAt: _date,
        ...fields
      } = original.art;
      data = {
        ...fields,
        note: typeof body.note === "string" ? body.note.trim() : "",
      };
      if (data.note.length > 2000)
        throw new ApiError("A note can be at most 2000 characters.");
    } else data = { ...parseArtwork(body), source: "met", fileId: null };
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
