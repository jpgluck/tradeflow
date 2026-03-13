import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendSMS } from "@/lib/twilio";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { message } = await req.json();
  const businessId = (session.user as any).businessId;

  const [lead, business] = await Promise.all([
    prisma.lead.findFirst({ where: { id, businessId } }),
    prisma.business.findUnique({ where: { id: businessId } }),
  ]);

  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!lead.phone) return NextResponse.json({ error: "Lead has no phone number" }, { status: 400 });

  const sid = await sendSMS(lead.phone, message, business?.twilioPhoneNumber || undefined);

  await prisma.message.create({
    data: {
      leadId: lead.id,
      direction: "OUTBOUND",
      channel: "SMS",
      content: message,
      status: sid ? "delivered" : "failed",
      externalId: sid,
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadId: lead.id,
      type: "SMS",
      description: `SMS sent: "${message}"`,
    },
  });

  return NextResponse.json({ success: true, sid });
}
