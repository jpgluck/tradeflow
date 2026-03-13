import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createLeadSchema } from "@/lib/validations/lead";
import { computeLeadScore } from "@/lib/lead-scoring";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const leads = await prisma.lead.findMany({
    where: {
      businessId: (session.user as any).businessId,
      ...(status && status !== "ALL" ? { status: status as any } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { phone: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ score: "desc" }, { createdAt: "desc" }],
    include: {
      _count: { select: { messages: true, activities: true } },
    },
  });

  return NextResponse.json(leads);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const businessId = (session.user as any).businessId;
  const score = computeLeadScore({ ...data, createdAt: new Date() });

  const lead = await prisma.lead.create({
    data: {
      ...data,
      email: data.email || null,
      businessId,
      score,
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadId: lead.id,
      type: "NOTE",
      description: `Lead created manually by ${session.user.name || session.user.email}`,
    },
  });

  return NextResponse.json(lead, { status: 201 });
}
