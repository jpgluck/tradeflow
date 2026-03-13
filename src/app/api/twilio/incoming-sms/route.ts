import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendSMS, validateTwilioSignature } from "@/lib/twilio";
import { generateLeadReply } from "@/lib/anthropic";
import { computeLeadScore } from "@/lib/lead-scoring";

export async function POST(req: NextRequest) {
  // Parse form body (Twilio sends application/x-www-form-urlencoded)
  const body = await req.text();
  const params = Object.fromEntries(new URLSearchParams(body));

  const signature = req.headers.get("x-twilio-signature") || "";
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/incoming-sms`;

  // Validate Twilio signature in production
  if (process.env.NODE_ENV === "production") {
    const valid = validateTwilioSignature(signature, url, params);
    if (!valid) {
      return new NextResponse("Forbidden", { status: 403 });
    }
  }

  const fromPhone = params.From;
  const toPhone = params.To;
  const messageBody = params.Body;

  // Find business by Twilio phone number
  const business = await prisma.business.findFirst({
    where: { twilioPhoneNumber: toPhone },
    include: { settings: true },
  });

  if (!business) {
    console.log(`No business found for Twilio number ${toPhone}`);
    return new NextResponse("OK", { status: 200 });
  }

  // Find or create lead by phone
  let lead = await prisma.lead.findFirst({
    where: { businessId: business.id, phone: fromPhone },
    orderBy: { createdAt: "desc" },
  });

  if (!lead) {
    const score = computeLeadScore({ phone: fromPhone, source: "SMS", createdAt: new Date() });
    lead = await prisma.lead.create({
      data: {
        businessId: business.id,
        firstName: "SMS",
        lastName: "Lead",
        phone: fromPhone,
        source: "SMS",
        status: "NEW",
        score,
        notes: messageBody,
      },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: "NOTE",
        description: `New lead created via inbound SMS from ${fromPhone}`,
      },
    });
  }

  // Store inbound message
  await prisma.message.create({
    data: {
      leadId: lead.id,
      direction: "INBOUND",
      channel: "SMS",
      content: messageBody,
    },
  });

  // Auto-reply if enabled
  if (business.settings?.leadAutoReplyEnabled && business.settings?.leadAutoReplySms) {
    try {
      const replyText = await generateLeadReply({
        businessName: business.name,
        industry: business.industry,
        leadName: `${lead.firstName} ${lead.lastName}`,
        serviceNeeded: lead.serviceNeeded,
        leadMessage: messageBody,
        aiPersonality: business.settings?.aiPersonality,
      });

      const sid = await sendSMS(fromPhone, replyText, toPhone);

      await prisma.message.create({
        data: {
          leadId: lead.id,
          direction: "OUTBOUND",
          channel: "SMS",
          content: replyText,
          status: sid ? "delivered" : "failed",
          externalId: sid,
        },
      });

      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: "AI_REPLY",
          description: `AI auto-reply sent via SMS: "${replyText}"`,
        },
      });
    } catch (err) {
      console.error("Auto-reply error:", err);
    }
  }

  // Return empty TwiML response (no extra SMS from Twilio)
  return new NextResponse(
    `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`,
    { status: 200, headers: { "Content-Type": "text/xml" } }
  );
}
