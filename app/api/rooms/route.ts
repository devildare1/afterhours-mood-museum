import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { rooms, savedArtworks } from "@/db/schema";
import { apiError, authenticated, json } from "../_lib/server";
import { ApiError, readBody, textField } from "../_lib/validation";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const user = await authenticated();
    const db = getDb();
    const owned = await db
      .select()
      .from(rooms)
      .where(eq(rooms.userId, user.userId))
      .orderBy(desc(rooms.createdAt));
    const artworks = owned.length
      ? await db
          .select()
          .from(savedArtworks)
          .where(
            inArray(
              savedArtworks.roomId,
              owned.map((room) => room.id),
            ),
          )
          .orderBy(asc(savedArtworks.addedAt))
      : [];
    return json({
      rooms: owned.map(({ userId: _owner, ...room }) => ({
        ...room,
        artworks: artworks
          .filter((artwork) => artwork.roomId === room.id)
          .map(({ roomId: _room, ...artwork }) => artwork),
      })),
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    const user = await authenticated();
    const body = await readBody(request);
    const db = getDb();
    const existing = await db
      .select({ id: rooms.id })
      .from(rooms)
      .where(eq(rooms.userId, user.userId))
      .limit(101);
    if (existing.length >= 100)
      throw new ApiError("Your museum can hold up to 100 rooms.");
    const room = {
      id: crypto.randomUUID(),
      userId: user.userId,
      name: textField(body, "name", 80, true),
      description: textField(body, "description", 500),
      mood: textField(body, "mood", 40) || "Stillness",
      createdAt: new Date().toISOString(),
    };
    await db.insert(rooms).values(room);
    const { userId: _owner, ...publicRoom } = room;
    return json({ room: { ...publicRoom, artworks: [] } }, 201);
  } catch (error) {
    return apiError(error);
  }
}
