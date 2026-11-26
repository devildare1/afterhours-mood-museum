import assert from "node:assert/strict";
const base = process.env.AFTERHOURS_TEST_URL || "http://127.0.0.1:5173";
if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname))
  throw new Error("Smoke tests run only against the local development server.");
let checks = 0,
  roomId;
async function request(path, { method = "GET", body, cookie, origin } = {}) {
  const response = await fetch(base + path, {
    method,
    redirect: "manual",
    headers: {
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(origin ? { Origin: origin } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { response, data };
}
function check(condition, message) {
  assert.ok(condition, message);
  checks++;
  console.log("PASS", message);
}
const anonymous = await request("/api/rooms");
check(anonymous.response.status === 401, "anonymous private rooms rejected");
const spoofed = await fetch(base + "/api/rooms", {
  headers: {
    "oai-authenticated-user-id": "pretend",
    "oai-authenticated-user-email": "pretend@example.test",
  },
});
check(spoofed.status === 401, "local auth strips forged identity headers");
const signIn = await fetch(base + "/signin-with-chatgpt?return_to=%2F", {
  redirect: "manual",
});
const cookie = signIn.headers.get("set-cookie")?.split(";")[0];
check(Boolean(cookie), "development sign-in provides test session");
const me = await request("/api/me", { cookie });
check(
  me.data?.user?.email === "seedy@sites.test",
  "signed-in identity returned",
);
try {
  const invalid = await request("/api/rooms", {
    method: "POST",
    body: { name: "  " },
    cookie,
  });
  check(invalid.response.status === 400, "blank room names rejected");
  const cross = await request("/api/rooms", {
    method: "POST",
    body: { name: "Should not exist" },
    cookie,
    origin: "https://other.example",
  });
  check(cross.response.status === 403, "cross-origin writes rejected");
  const create = await request("/api/rooms", {
    method: "POST",
    cookie,
    body: {
      name: "Smoke test — disposable",
      description: "Created by local integration test",
      mood: "Stillness",
    },
  });
  check(create.response.status === 201, "room created in SQLite-backed D1");
  roomId = create.data.room.id;
  const art = {
    objectId: 436535,
    title: "Wheat Field with Cypresses",
    artist: "Vincent van Gogh",
    date: "1889",
    image: "/art/436535.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436535",
    medium: "Oil on canvas",
    note: "The sky feels alive.",
  };
  const save = await request(`/api/rooms/${roomId}/artworks`, {
    method: "POST",
    cookie,
    body: art,
  });
  check(save.response.status === 201, "artwork and curator note saved");
  const artId = save.data.artwork.id;
  const duplicate = await request(`/api/rooms/${roomId}/artworks`, {
    method: "POST",
    cookie,
    body: art,
  });
  check(duplicate.response.status === 409, "duplicate saves rejected");
  const persisted = await request("/api/rooms", { cookie });
  check(
    persisted.data.rooms.some(
      (r) => r.id === roomId && r.artworks[0].note === art.note,
    ),
    "new request reads persisted artwork and note",
  );
  const patched = await request(`/api/rooms/${roomId}`, {
    method: "PATCH",
    cookie,
    body: { name: "A different Sunday" },
  });
  check(
    patched.data?.room?.name === "A different Sunday" &&
      patched.data.room.artworks.length === 1,
    "room editing returns saved artwork",
  );
  const edited = await request(`/api/rooms/${roomId}/artworks/${artId}`, {
    method: "PATCH",
    cookie,
    body: { note: "A new thought." },
  });
  check(edited.response.status === 200, "curator note edited");
  const reread = await request("/api/rooms", { cookie });
  check(
    reread.data.rooms.find((r) => r.id === roomId).artworks[0].note ===
      "A new thought.",
    "edited note persisted",
  );
  const missing = await request("/api/rooms/not-yours", {
    method: "PATCH",
    cookie,
    body: { name: "No" },
  });
  check(
    missing.response.status === 404,
    "unknown or unowned room cannot be updated",
  );
  const invalidImage = await request(`/api/rooms/${roomId}/artworks`, {
    method: "POST",
    cookie,
    body: { ...art, objectId: 436528, image: "javascript:alert(1)" },
  });
  check(invalidImage.response.status === 400, "unsafe artwork URLs rejected");
  const remove = await request(`/api/rooms/${roomId}/artworks/${artId}`, {
    method: "DELETE",
    cookie,
  });
  check(remove.response.status === 200, "saved artwork removed");
  const invalidSearch = await request("/api/collection?q=x");
  check(invalidSearch.response.status === 400, "too-short search rejected");
  const live = await request("/api/collection?q=van%20gogh");
  check(
    live.response.status === 200 && live.data.artworks.length > 0,
    "live Met search returns public-domain artwork",
  );
  const detail = await request("/api/artworks/436535");
  check(
    detail.response.status === 200 && detail.data.artwork.objectId === 436535,
    "individual museum record normalized",
  );
  const anonSave = await request(`/api/rooms/${roomId}/artworks`, {
    method: "POST",
    body: art,
  });
  check(anonSave.response.status === 401, "anonymous writes rejected");
} finally {
  if (roomId) {
    const cleanup = await request(`/api/rooms/${roomId}`, {
      method: "DELETE",
      cookie,
    });
    check(cleanup.response.status === 200, "disposable room deleted");
  }
}
const final = await request("/api/rooms", { cookie });
check(
  !final.data.rooms.some((r) => r.id === roomId),
  "deleted room absent on next request",
);
console.log(`${checks} integration checks passed.`);
