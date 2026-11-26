import type { Artwork } from "@/lib/collection";
import { ApiError, positiveId } from "./validation";
const base = "https://collectionapi.metmuseum.org/public/collection";
const cache = new Map<string, { expires: number; value: unknown }>();
export async function metFetch<T>(path: string): Promise<T> {
  const found = cache.get(path);
  if (found && found.expires > Date.now()) return found.value as T;
  try {
    const response = await fetch(`${base}${path}`, {
      signal: AbortSignal.timeout(9000),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Museum response ${response.status}`);
    const value = await response.json();
    if (cache.size >= 150) cache.delete(cache.keys().next().value!);
    cache.set(path, { expires: Date.now() + 300000, value });
    return value as T;
  } catch {
    throw new ApiError(
      "The museum is taking a little longer today. Try again, or explore our curated collection.",
      502,
    );
  }
}
type MetRecord = {
  objectID: number;
  title: string;
  artistDisplayName: string;
  objectDate: string;
  primaryImageSmall: string;
  primaryImage: string;
  objectURL: string;
  medium: string;
  isPublicDomain: boolean;
};
export async function getMetArtwork(id: number): Promise<Artwork | null> {
  positiveId(id);
  const object = await metFetch<MetRecord>(`/v1/objects/${id}`);
  const image = object.primaryImageSmall || object.primaryImage;
  if (!object.isPublicDomain || !image) return null;
  return {
    objectId: object.objectID,
    title: object.title,
    artist: object.artistDisplayName || "Artist unknown",
    date: object.objectDate,
    image,
    url:
      object.objectURL ||
      `https://www.metmuseum.org/art/collection/search/${object.objectID}`,
    medium: object.medium,
    moods: [],
  };
}
