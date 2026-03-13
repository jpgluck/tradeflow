import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const businessId = (session.user as any).businessId;
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    include: { settings: true },
  });

  return NextResponse.json(business);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const businessId = (session.user as any).businessId;
  const body = await req.json();

  const { twilioPhoneNumber, leadAutoReplyEnabled, leadAutoReplySms, aiPersonality } = body;

  await prisma.business.update({
    where: { id: businessId },
    data: { twilioPhoneNumber: twilioPhoneNumber || null },
  });

  await prisma.businessSettings.upsert({
    where: { businessId },
    update: { leadAutoReplyEnabled, leadAutoReplySms, aiPersonality: aiPersonality || null },
    create: { businessId, leadAutoReplyEnabled, leadAutoReplySms, aiPersonality: aiPersonality || null },
  });

  return NextResponse.json({ success: true });
}
