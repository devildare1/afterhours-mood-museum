import { env } from "cloudflare:workers";
import { inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { savedArtworks } from "@/db/schema";
import { ApiError } from "./validation";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export function imageType(bytes: Uint8Array): string | null {
  if (
    bytes.length >= 8 &&
    [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b)
  )
    return "image/png";
  if (
    bytes.length >= 3 &&
    bytes[0] === 255 &&
    bytes[1] === 216 &&
    bytes[2] === 255
  )
    return "image/jpeg";
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  )
    return "image/webp";
  return null;
}
export async function boundedUploadBody(request: Request) {
  const limit = MAX_IMAGE_BYTES + 32768;
  if (Number(request.headers.get("content-length")) > limit)
    throw new ApiError("Choose an image smaller than 5 MB.", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError("Choose an image to upload.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      throw new ApiError("Choose an image smaller than 5 MB.", 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    return await new Response(bytes, {
      headers: { "Content-Type": request.headers.get("content-type") || "" },
    }).formData();
  } catch {
    throw new ApiError("The upload could not be read. Choose the image again.");
  }
}
export async function removeUnusedFiles(fileIds: string[]) {
  const ids = [...new Set(fileIds)];
  if (!ids.length || !env.BUCKET) return;
  // A personal work may be collected into several rooms. Retain shared files.
  const referenced = await getDb()
    .select({ fileId: savedArtworks.fileId })
    .from(savedArtworks)
    .where(inArray(savedArtworks.fileId, ids));
  const remaining = new Set(referenced.map((row) => row.fileId));
  const unused = ids.filter((id) => !remaining.has(id));
  if (unused.length) {
    try {
      await env.BUCKET.delete(unused.map((id) => `artworks/${id}`));
    } catch (error) {
      console.error("Private artwork cleanup failed", error);
    }
  }
}
