import { env } from "cloudflare:workers";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rooms, savedArtworks } from "@/db/schema";
import { apiError, authenticated, json, ownedRoom } from "../../../_lib/server";
import {
  ApiError,
  assertSameOrigin,
  textField,
} from "../../../_lib/validation";
import {
  boundedUploadBody,
  imageType,
  MAX_IMAGE_BYTES,
} from "../../../_lib/uploads";
export const dynamic = "force-dynamic";
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let writtenFile: string | null = null;
  try {
    const user = await authenticated();
    assertSameOrigin(request);
    const { id: roomId } = await context.params;
    await ownedRoom(roomId, user.userId);
    if (!request.headers.get("content-type")?.startsWith("multipart/form-data"))
      throw new ApiError("Send an artwork image with this form.", 415);
    if (!env.BUCKET)
      throw new ApiError(
        "Image storage is temporarily unavailable. Please try again.",
        503,
      );
    const db = getDb();
    const count = await db
      .select({ id: savedArtworks.id })
      .from(savedArtworks)
      .where(eq(savedArtworks.roomId, roomId))
      .limit(100);
    if (count.length >= 100)
      throw new ApiError("A room can hold up to 100 artworks.");
    const uploads = await db
      .selectDistinct({ fileId: savedArtworks.fileId })
      .from(savedArtworks)
      .innerJoin(rooms, eq(rooms.id, savedArtworks.roomId))
      .where(
        and(
          eq(rooms.userId, user.userId),
          eq(savedArtworks.source, "personal"),
        ),
      )
      .limit(100);
    if (uploads.length >= 100)
      throw new ApiError(
        "Your collection can hold up to 100 uploaded artworks.",
      );
    const form = await boundedUploadBody(request),
      file = form.get("image");
    if (!(file instanceof File) || file.size === 0)
      throw new ApiError("Choose a JPG, PNG, or WebP image.");
    if (file.size > MAX_IMAGE_BYTES)
      throw new ApiError("Choose an image smaller than 5 MB.", 413);
    const bytes = new Uint8Array(await file.arrayBuffer()),
      type = imageType(bytes);
    if (!type)
      throw new ApiError(
        "Upload a JPG, PNG, or WebP image. Other file types are not supported.",
      );
    const fields = Object.fromEntries(
      ["title", "artist", "date", "medium", "note"].map((key) => [
        key,
        form.get(key) ?? "",
      ]),
    );
    const title = textField(fields, "title", 300, true),
      artist = textField(fields, "artist", 250) || "Artist not specified",
      date = textField(fields, "date", 150),
      medium = textField(fields, "medium", 500),
      note = textField(fields, "note", 2000);
    const id = crypto.randomUUID(),
      fileId = crypto.randomUUID();
    const artwork = {
      id,
      roomId,
      objectId: -parseInt(id.replaceAll("-", "").slice(0, 12), 16) - 1,
      source: "personal",
      fileId,
      title,
      artist,
      date,
      medium,
      note,
      image: `/api/personal-artworks/${fileId}/image`,
      url: "",
      addedAt: new Date().toISOString(),
    };
    await env.BUCKET.put(`artworks/${fileId}`, bytes, {
      httpMetadata: { contentType: type },
    });
    writtenFile = fileId;
    await db.insert(savedArtworks).values(artwork);
    writtenFile = null;
    const { roomId: _room, fileId: _file, ...publicArtwork } = artwork;
    return json({ artwork: publicArtwork }, 201);
  } catch (error) {
    if (writtenFile && env.BUCKET) {
      try {
        await env.BUCKET.delete(`artworks/${writtenFile}`);
      } catch {}
    }
    return apiError(error);
  }
}
