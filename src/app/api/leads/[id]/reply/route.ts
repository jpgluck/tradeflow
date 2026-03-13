import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateLeadReply } from "@/lib/anthropic";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const businessId = (session.user as any).businessId;

  const lead = await prisma.lead.findFirst({
    where: { id, businessId },
  });
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const settings = await prisma.businessSettings.findUnique({
    where: { businessId },
  });

  const replyText = await generateLeadReply({
    businessName: (session.user as any).businessName,
    industry: (session.user as any).businessIndustry,
    leadName: `${lead.firstName} ${lead.lastName}`,
    serviceNeeded: lead.serviceNeeded,
    leadMessage: lead.notes,
    aiPersonality: settings?.aiPersonality,
  });

  return NextResponse.json({ reply: replyText });
}
