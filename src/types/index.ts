export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL_SENT" | "WON" | "LOST" | "UNRESPONSIVE";
export type LeadSource = "WEBSITE" | "PHONE" | "SMS" | "REFERRAL" | "GOOGLE_ADS" | "FACEBOOK_ADS" | "YELP" | "MANUAL" | "OTHER";
export type UserRole = "OWNER" | "ADMIN" | "TECHNICIAN" | "OFFICE_STAFF";

export interface Lead {
  id: string;
  businessId: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  source: LeadSource;
  status: LeadStatus;
  score: number;
  serviceNeeded?: string | null;
  notes?: string | null;
  estimatedValue?: number | null;
  utmSource?: string | null;
  utmCampaign?: string | null;
  createdAt: string;
  updatedAt: string;
  activities?: LeadActivity[];
  messages?: Message[];
}

export interface LeadActivity {
  id: string;
  leadId: string;
  type: string;
  description: string;
  createdAt: string;
}

export interface Message {
  id: string;
  leadId: string;
  direction: "INBOUND" | "OUTBOUND";
  channel: "SMS" | "EMAIL" | "IN_APP";
  content: string;
  status?: string | null;
  externalId?: string | null;
  sentAt: string;
}

export interface Business {
  id: string;
  name: string;
  industry: string;
  phone?: string | null;
  email?: string | null;
  twilioPhoneNumber?: string | null;
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  PROPOSAL_SENT: "Proposal Sent",
  WON: "Won",
  LOST: "Lost",
  UNRESPONSIVE: "Unresponsive",
};

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  NEW: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-yellow-100 text-yellow-700",
  QUALIFIED: "bg-purple-100 text-purple-700",
  PROPOSAL_SENT: "bg-orange-100 text-orange-700",
  WON: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
  UNRESPONSIVE: "bg-gray-100 text-gray-600",
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  WEBSITE: "Website",
  PHONE: "Phone",
  SMS: "SMS",
  REFERRAL: "Referral",
  GOOGLE_ADS: "Google Ads",
  FACEBOOK_ADS: "Facebook Ads",
  YELP: "Yelp",
  MANUAL: "Manual",
  OTHER: "Other",
};
