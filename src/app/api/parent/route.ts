import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createParentLink, listParentLinks, revokeParentLink } from "@/server/parent";

const postSchema = z.object({ label: z.string().trim().max(60).nullish(), parentEmail: z.string().trim().toLowerCase().email().max(120).nullish() });
const deleteSchema = z.object({ id: z.string().trim().min(1).max(64) });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ links: await listParentLinks(session.user.id) });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await createParentLink(session.user.id, parsed.data.label || null, parsed.data.parentEmail || null);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 403 });
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  return NextResponse.json({ id: res.id, url: `${origin}/parent/${res.token}`, expiresAt: res.expiresAt }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const ok = await revokeParentLink(session.user.id, parsed.data.id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
