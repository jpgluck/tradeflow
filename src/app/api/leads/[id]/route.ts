import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateLeadSchema } from "@/lib/validations/lead";
import { computeLeadScore } from "@/lib/lead-scoring";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const lead = await prisma.lead.findFirst({
    where: { id, businessId: (session.user as any).businessId },
    include: {
      activities: { orderBy: { createdAt: "desc" } },
      messages: { orderBy: { sentAt: "asc" } },
    },
  });

  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(lead);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.lead.findFirst({
    where: { id, businessId: (session.user as any).businessId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = parsed.data;
  const score = computeLeadScore({
    phone: data.phone ?? existing.phone,
    email: data.email ?? existing.email,
    serviceNeeded: data.serviceNeeded ?? existing.serviceNeeded,
    estimatedValue: data.estimatedValue ?? existing.estimatedValue,
    source: data.source ?? existing.source,
    createdAt: existing.createdAt,
  });

  const updated = await prisma.lead.update({
    where: { id },
    data: { ...data, score },
  });

  if (data.status && data.status !== existing.status) {
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        type: "STATUS_CHANGE",
        description: `Status changed from ${existing.status} to ${data.status}`,
      },
    });
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.lead.findFirst({
    where: { id, businessId: (session.user as any).businessId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.lead.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
