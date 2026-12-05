import { removeUnusedFiles } from "../../_lib/uploads";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rooms, savedArtworks } from "@/db/schema";
import { apiError, authenticated, json, ownedRoom } from "../../_lib/server";
import { assertSameOrigin, readBody, textField } from "../../_lib/validation";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    const user = await authenticated();
    const { id } = await context.params;
    await ownedRoom(id, user.userId);
    const body = await readBody(request);
    const values: { name?: string; description?: string; mood?: string } = {};
    if ("name" in body) values.name = textField(body, "name", 80, true);
    if ("description" in body)
      values.description = textField(body, "description", 500);
    if ("mood" in body) values.mood = textField(body, "mood", 40, true);
    if (Object.keys(values).length)
      await getDb()
        .update(rooms)
        .set(values)
        .where(and(eq(rooms.id, id), eq(rooms.userId, user.userId)));
    const room = await ownedRoom(id, user.userId);
    const artworks = await getDb()
      .select()
      .from(savedArtworks)
      .where(eq(savedArtworks.roomId, id));
    const { userId: _owner, ...publicRoom } = room;
    return json({
      room: {
        ...publicRoom,
        artworks: artworks.map(({ roomId: _room, ...artwork }) => artwork),
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request, context: Context) {
  try {
    const user = await authenticated();
    assertSameOrigin(request);
    const { id } = await context.params;
    await ownedRoom(id, user.userId);
    const files = await getDb()
      .select({ fileId: savedArtworks.fileId })
      .from(savedArtworks)
      .where(eq(savedArtworks.roomId, id));
    await getDb()
      .delete(rooms)
      .where(and(eq(rooms.id, id), eq(rooms.userId, user.userId)));
    await removeUnusedFiles(
      files.flatMap((row) => (row.fileId ? [row.fileId] : [])),
    );
    return json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
