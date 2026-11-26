export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export function textField(
  body: Record<string, unknown>,
  key: string,
  max: number,
  required = false,
): string {
  const value = body[key];
  if (value === undefined && !required) return "";
  if (typeof value !== "string") throw new ApiError(`${key} must be text.`);
  const cleaned = value.trim();
  if (required && !cleaned) throw new ApiError(`${key} is required.`);
  if (cleaned.length > max)
    throw new ApiError(`${key} must be ${max} characters or fewer.`);
  return cleaned;
}

export function positiveId(value: unknown): number {
  const id =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (
    typeof id !== "number" ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > 99999999
  )
    throw new ApiError("Choose a valid Met artwork.");
  return id;
}

export function safeArtworkImage(value: string): boolean {
  if (/^\/(art|images)\/[a-zA-Z0-9/_.,%-]+$/.test(value)) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      (url.hostname === "images.metmuseum.org" ||
        url.hostname === "collectionapi.metmuseum.org")
    );
  } catch {
    return false;
  }
}

export function safeArtworkLink(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      (url.hostname === "www.metmuseum.org" || url.hostname === "metmuseum.org")
    );
  } catch {
    return false;
  }
}

export function parseArtwork(body: Record<string, unknown>) {
  const artwork = {
    objectId: positiveId(body.objectId),
    title: textField(body, "title", 1000, true),
    artist: textField(body, "artist", 500) || "Unknown artist",
    date: textField(body, "date", 150),
    image: textField(body, "image", 2000, true),
    url: textField(body, "url", 1000, true),
    medium: textField(body, "medium", 2000),
    note: textField(body, "note", 2000),
  };
  if (!safeArtworkImage(artwork.image) || !safeArtworkLink(artwork.url))
    throw new ApiError("Use an artwork image and link from The Met.");
  return artwork;
}

export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    throw new ApiError("This action must come from Afterhours.", 403);
  if (request.headers.get("sec-fetch-site") === "cross-site")
    throw new ApiError("This action must come from Afterhours.", 403);
}

export async function readBody(
  request: Request,
): Promise<Record<string, unknown>> {
  assertSameOrigin(request);
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    throw new ApiError("Send JSON for this action.", 415);
  const maxBytes = 16384;
  if (Number(request.headers.get("content-length")) > maxBytes)
    throw new ApiError("This request is too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError("A JSON body is required.");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new ApiError("This request is too large.", 413);
    }
    chunks.push(value);
  }
  const joined = new Uint8Array(bytes);
  let at = 0;
  for (const chunk of chunks) {
    joined.set(chunk, at);
    at += chunk.length;
  }
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(joined));
  } catch {
    throw new ApiError("Enter valid JSON.");
  }
  if (!body || Array.isArray(body) || typeof body !== "object")
    throw new ApiError("A JSON object is required.");
  return body as Record<string, unknown>;
}
