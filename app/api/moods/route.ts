import { eq, asc } from "drizzle-orm";
import { getDb } from "@/db";
import { customMoods } from "@/db/schema";
import { apiError, authenticated, json } from "../_lib/server";
import { ApiError, readBody, textField } from "../_lib/validation";
export const dynamic = "force-dynamic";
const defaults = ["Stillness", "Wanderlust", "Wonder", "Melancholy", "Joy"];
export async function GET() {
  try {
    const user = await authenticated();
    const moods = await getDb()
      .select({
        id: customMoods.id,
        name: customMoods.name,
        baseMood: customMoods.baseMood,
      })
      .from(customMoods)
      .where(eq(customMoods.userId, user.userId))
      .orderBy(asc(customMoods.createdAt));
    return json({ moods });
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    const user = await authenticated(),
      body = await readBody(request);
    const name = textField(body, "name", 40, true).replace(/\s+/g, " ");
    const nameKey = name.toLocaleLowerCase("en-US");
    if (
      ["all moods", ...defaults.map((m) => m.toLowerCase())].includes(nameKey)
    )
      throw new ApiError(
        "That mood already exists. Try a name of your own.",
        409,
      );
    const baseMood = textField(body, "baseMood", 40, true);
    if (!defaults.includes(baseMood))
      throw new ApiError("Choose a starting feeling from the list.");
    const db = getDb();
    const existing = await db
      .select({ id: customMoods.id })
      .from(customMoods)
      .where(eq(customMoods.userId, user.userId))
      .limit(50);
    if (existing.length >= 50)
      throw new ApiError("You can keep up to 50 custom moods.");
    const record = {
      id: crypto.randomUUID(),
      userId: user.userId,
      name,
      nameKey,
      baseMood,
      createdAt: new Date().toISOString(),
    };
    const inserted = await db
      .insert(customMoods)
      .values(record)
      .onConflictDoNothing()
      .returning({ id: customMoods.id });
    if (!inserted.length)
      throw new ApiError("You already have a mood with that name.", 409);
    return json({ mood: { id: record.id, name, baseMood } }, 201);
  } catch (error) {
    return apiError(error);
  }
}
