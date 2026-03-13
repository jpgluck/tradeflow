import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateLeadReply(params: {
  businessName: string;
  industry: string;
  leadName: string;
  serviceNeeded: string | null;
  leadMessage: string | null;
  aiPersonality?: string | null;
}): Promise<string> {
  const { businessName, industry, leadName, serviceNeeded, leadMessage, aiPersonality } = params;

  const systemPrompt = `You are a professional assistant for ${businessName}, a ${industry.replace(/_/g, " ").toLowerCase()} company.
${aiPersonality ? `\nBusiness context: ${aiPersonality}` : ""}

Generate a warm, professional SMS reply to an incoming lead. Be brief (under 160 characters), friendly, and include a call to action (e.g., "Call us now" or "We'll call you shortly"). Do NOT include placeholder text like [Business Name]. Use the actual business name provided.`;

  const userMessage = `Lead name: ${leadName}
Service needed: ${serviceNeeded || "Not specified"}
Lead's message: ${leadMessage || "No message provided"}

Generate a brief SMS reply.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const content = response.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text.trim();
}
