import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
const base = process.env.AFTERHOURS_TEST_URL || "http://127.0.0.1:5173";
if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname))
  throw new Error("Run these tests only against local development.");
let checks = 0,
  moodId;
const roomIds = [];
function check(value, label) {
  assert.ok(value, label);
  checks++;
  console.log("PASS", label);
}
const login = await fetch(base + "/signin-with-chatgpt?return_to=%2F", {
    redirect: "manual",
  }),
  cookie = login.headers.get("set-cookie")?.split(";")[0];
assert.ok(cookie);
async function api(path, method = "GET", body, authenticated = true) {
  const r = await fetch(base + path, {
    method,
    headers: {
      ...(authenticated ? { Cookie: cookie } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1EAAAAASUVORK5CYII=",
  "base64",
);
async function upload(
  roomId,
  bytes = png,
  type = "image/png",
  name = "private-painting.png",
) {
  const form = new FormData();
  form.set("image", new File([bytes], name, { type }));
  form.set("title", "Personal integration test");
  form.set("artist", "Local test artist");
  form.set("note", "A private thought.");
  const r = await fetch(base + `/api/rooms/${roomId}/personal-artworks`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: form,
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
try {
  check(
    (await api("/api/moods", "GET", undefined, false)).status === 401,
    "custom moods require sign-in",
  );
  const name = "Test feeling " + Date.now();
  const created = await api("/api/moods", "POST", { name, baseMood: "Wonder" });
  check(created.status === 201, "custom mood created");
  moodId = created.data.mood.id;
  check(
    (await api("/api/moods")).data.moods.some(
      (m) => m.id === moodId && m.baseMood === "Wonder",
    ),
    "custom mood persists on a new request",
  );
  check(
    (
      await api("/api/moods", "POST", {
        name: name.toUpperCase(),
        baseMood: "Joy",
      })
    ).status === 409,
    "case-insensitive duplicate moods rejected",
  );
  check(
    (await api("/api/moods", "POST", { name: "All moods", baseMood: "Joy" }))
      .status === 409,
    "reserved mood names rejected",
  );
  check(
    (
      await api("/api/moods", "POST", {
        name: "Other test",
        baseMood: "Imaginary",
      })
    ).status === 400,
    "invalid starting mood rejected",
  );
  for (let i = 0; i < 2; i++) {
    const room = await api("/api/rooms", "POST", {
      name: `Disposable personal-art room ${i}`,
      mood: name,
    });
    assert.equal(room.status, 201);
    roomIds.push(room.data.room.id);
  }
  check(
    (await api("/api/rooms")).data.rooms.some(
      (r) => r.id === roomIds[0] && r.mood === name,
    ),
    "custom mood can label a persisted room",
  );
  const bad = await upload(
    roomIds[0],
    Buffer.from("<svg><script>alert(1)</script></svg>"),
    "image/jpeg",
    "fake.jpg",
  );
  check(
    bad.status === 400,
    "image content checked rather than trusting filename or MIME",
  );
  const tooBig = await upload(
    roomIds[0],
    Buffer.alloc(5 * 1024 * 1024 + 1),
    "image/png",
    "oversize.png",
  );
  check(tooBig.status === 413, "oversize image rejected");
  const large = await upload(
    roomIds[0],
    Buffer.concat([png, Buffer.alloc(2 * 1024 * 1024)]),
  );
  check(
    large.status === 201,
    "image larger than 1 MB accepted within the upload limit",
  );
  await api(
    `/api/rooms/${roomIds[0]}/artworks/${large.data.artwork.id}`,
    "DELETE",
  );
  const saved = await upload(roomIds[0]);
  check(saved.status === 201, "personal artwork uploaded to private storage");
  const art = saved.data.artwork;
  check(
    art.source === "personal" &&
      art.objectId < 0 &&
      art.note === "A private thought.",
    "personal metadata and note preserved",
  );
  const image = await fetch(base + art.image, { headers: { Cookie: cookie } });
  check(
    image.status === 200 && image.headers.get("content-type") === "image/png",
    "owner can retrieve uploaded image",
  );
  check(
    image.headers.get("cache-control").includes("no-store"),
    "private image is not cached",
  );
  check(
    (await fetch(base + art.image)).status === 401,
    "anonymous visitors cannot retrieve private image",
  );
  const copy = await api(`/api/rooms/${roomIds[1]}/artworks`, "POST", {
    personalArtworkId: art.id,
    note: "Also belongs here.",
  });
  check(copy.status === 201, "own artwork can be collected into another room");
  check(
    (
      await api(`/api/rooms/${roomIds[1]}/artworks`, "POST", {
        personalArtworkId: art.id,
      })
    ).status === 409,
    "duplicate personal artwork prevented",
  );
  await api(`/api/rooms/${roomIds[0]}`, "DELETE");
  roomIds.shift();
  check(
    (await fetch(base + art.image, { headers: { Cookie: cookie } })).status ===
      200,
    "shared image remains after its original room is deleted",
  );
  const persisted = (await api("/api/rooms")).data.rooms.find(
    (r) => r.id === roomIds[0],
  );
  check(
    persisted.artworks[0].note === "Also belongs here.",
    "personal artwork and copied note survive reload",
  );
  await api(`/api/rooms/${roomIds[0]}`, "DELETE");
  roomIds.shift();
  check(
    (await fetch(base + art.image, { headers: { Cookie: cookie } })).status ===
      404,
    "removed private artwork is no longer accessible",
  );
} finally {
  for (const id of roomIds) await api(`/api/rooms/${id}`, "DELETE");
  if (moodId) {
    assert.match(moodId, /^[a-f0-9-]{36}$/);
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        "./scripts/sites-env.mjs",
        "./node_modules/wrangler/bin/wrangler.js",
        "d1",
        "execute",
        "DB",
        "--local",
        "--config",
        "dist/server/wrangler.json",
        "--persist-to",
        ".wrangler/state",
        "--command",
        `DELETE FROM custom_moods WHERE id='${moodId}' AND user_id='local_seedy'`,
      ],
      { stdio: "pipe" },
    );
    assert.equal(result.status, 0, "local mood fixture cleanup");
  }
}
console.log(`${checks} personal-feature integration checks passed.`);
