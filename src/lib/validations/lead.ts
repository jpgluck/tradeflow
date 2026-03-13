import { z } from "zod";

export const createLeadSchema = z.object({
  firstName: z.string().min(1, "First name required"),
  lastName: z.string().min(1, "Last name required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  source: z.enum(["WEBSITE","PHONE","SMS","REFERRAL","GOOGLE_ADS","FACEBOOK_ADS","YELP","MANUAL","OTHER"]).default("MANUAL"),
  status: z.enum(["NEW","CONTACTED","QUALIFIED","PROPOSAL_SENT","WON","LOST","UNRESPONSIVE"]).optional(),
  serviceNeeded: z.string().optional(),
  notes: z.string().optional(),
  estimatedValue: z.number().positive().optional().nullable(),
  utmSource: z.string().optional(),
  utmCampaign: z.string().optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
