import { and, eq } from "drizzle-orm";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { rooms } from "@/db/schema";
import { ApiError } from "./validation";

export async function authenticated() {
  const user = await getChatGPTUser();
  if (!user) throw new ApiError("Sign in to open your rooms.", 401);
  return user;
}

export async function ownedRoom(roomId: string, userId: string) {
  const [room] = await getDb()
    .select()
    .from(rooms)
    .where(and(eq(rooms.id, roomId), eq(rooms.userId, userId)))
    .limit(1);
  if (!room) throw new ApiError("This room could not be found.", 404);
  return room;
}

export function apiError(error: unknown) {
  if (error instanceof ApiError)
    return Response.json(
      { error: error.message },
      { status: error.status, headers: { "Cache-Control": "no-store" } },
    );
  console.error("Afterhours API error:", error);
  return Response.json(
    { error: "Something went wrong. Please try again." },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
