import { removeSubscriber } from "@/lib/server/subscribers-sheet";

/** One-click unsubscribe: Gmail and other mail apps POST here from their own Unsubscribe button. */
export async function POST(request: Request) {
  try {
    await removeSubscriber(new URL(request.url).searchParams.get("id") ?? "");
    return new Response("Unsubscribed");
  } catch (error) {
    console.error(error);
    return new Response("Please try again", { status: 500 });
  }
}

/** Mail apps without one-click open the link instead. */
export function GET(request: Request) {
  const { search, origin } = new URL(request.url);
  return Response.redirect(`${origin}/unsubscribe${search}`);
}
