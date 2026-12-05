import { removeUnusedFiles } from "../../../../_lib/uploads";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { savedArtworks } from "@/db/schema";
import {
  apiError,
  authenticated,
  json,
  ownedRoom,
} from "../../../../_lib/server";
import {
  ApiError,
  assertSameOrigin,
  readBody,
  textField,
} from "../../../../_lib/validation";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string; artworkId: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    const user = await authenticated();
    const { id, artworkId } = await context.params;
    await ownedRoom(id, user.userId);
    const note = textField(await readBody(request), "note", 2000);
    const updated = await getDb()
      .update(savedArtworks)
      .set({ note })
      .where(and(eq(savedArtworks.id, artworkId), eq(savedArtworks.roomId, id)))
      .returning({ id: savedArtworks.id });
    if (!updated.length)
      throw new ApiError("This artwork could not be found.", 404);
    return json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request, context: Context) {
  try {
    const user = await authenticated();
    assertSameOrigin(request);
    const { id, artworkId } = await context.params;
    await ownedRoom(id, user.userId);
    const deleted = await getDb()
      .delete(savedArtworks)
      .where(and(eq(savedArtworks.id, artworkId), eq(savedArtworks.roomId, id)))
      .returning({ id: savedArtworks.id, fileId: savedArtworks.fileId });
    if (!deleted.length)
      throw new ApiError("This artwork could not be found.", 404);
    await removeUnusedFiles(
      deleted.flatMap((row) => (row.fileId ? [row.fileId] : [])),
    );
    return json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
