import { apiError, json } from "../../_lib/server";
import { ApiError, positiveId } from "../../_lib/validation";
import { getMetArtwork } from "../../_lib/met";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const artwork = await getMetArtwork(positiveId(id));
    if (!artwork)
      throw new ApiError(
        "This artwork does not have an available public-domain image.",
        404,
      );
    return json({ artwork });
  } catch (error) {
    return apiError(error);
  }
}
