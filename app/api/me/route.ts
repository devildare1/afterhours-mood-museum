import { getChatGPTUser } from "@/app/chatgpt-auth";
import { apiError, json } from "../_lib/server";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const user = await getChatGPTUser();
    return json({
      user: user ? { name: user.displayName, email: user.email } : null,
    });
  } catch (error) {
    return apiError(error);
  }
}
