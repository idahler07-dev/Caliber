import { NextResponse } from "next/server";
import { z } from "zod";
import { createParentLink, listParentLinks, revokeParentLink } from "@/server/parent";
import { requireApiUserId } from "@/server/session";

const postSchema = z.object({ label: z.string().trim().max(60).nullish(), parentEmail: z.string().trim().toLowerCase().email().max(120).nullish() });
const deleteSchema = z.object({ id: z.string().trim().min(1).max(64) });

export async function GET() {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ links: await listParentLinks(userId) });
}

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await createParentLink(userId, parsed.data.label || null, parsed.data.parentEmail || null);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 403 });
  const origin = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/+$/, "");
  return NextResponse.json({ id: res.id, url: `${origin}/parent/${res.token}`, expiresAt: res.expiresAt }, { status: 201 });
}

export async function DELETE(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const ok = await revokeParentLink(userId, parsed.data.id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
