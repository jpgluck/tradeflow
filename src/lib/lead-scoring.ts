type ScoreInput = {
  phone?: string | null;
  email?: string | null;
  serviceNeeded?: string | null;
  estimatedValue?: number | null;
  source?: string;
  createdAt?: Date;
};

export function computeLeadScore(lead: ScoreInput): number {
  let score = 0;

  if (lead.phone) score += 25;
  if (lead.email) score += 15;
  if (lead.serviceNeeded) score += 15;
  if (lead.estimatedValue && lead.estimatedValue >= 500) score += 20;
  if (lead.source === "GOOGLE_ADS" || lead.source === "FACEBOOK_ADS") score += 10;

  // Bonus if created recently (within 1 hour = very fresh lead)
  if (lead.createdAt) {
    const ageMs = Date.now() - new Date(lead.createdAt).getTime();
    if (ageMs < 60 * 60 * 1000) score += 15;
  }

  return Math.min(score, 100);
}
