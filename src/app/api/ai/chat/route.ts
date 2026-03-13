import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { anthropic } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { messages } = await req.json();
  const businessId = (session.user as any).businessId;
  const businessName = (session.user as any).businessName;
  const industry = (session.user as any).businessIndustry;

  // Gather quick context
  const [openLeads, newToday, wonLeads] = await Promise.all([
    prisma.lead.count({ where: { businessId, status: { notIn: ["WON", "LOST"] } } }),
    prisma.lead.count({
      where: {
        businessId,
        createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
    prisma.lead.count({ where: { businessId, status: "WON" } }),
  ]);

  const systemPrompt = `You are an AI business assistant for ${businessName}, a ${industry.replace(/_/g, " ").toLowerCase()} company using TradeFlow.

Today is ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}.

Current business snapshot:
- Open leads: ${openLeads}
- New leads today: ${newToday}
- Won leads (all time): ${wonLeads}

Help the business owner with lead management, business insights, and operational questions. Be concise, actionable, and speak like a knowledgeable business advisor — not a generic chatbot. Use plain language appropriate for a skilled trade business owner.`;

  const stream = await anthropic.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  const readableStream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readableStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
