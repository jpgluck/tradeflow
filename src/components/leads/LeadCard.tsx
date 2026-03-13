"use client";

import { Lead, LEAD_SOURCE_LABELS, LEAD_STATUS_COLORS, LEAD_STATUS_LABELS } from "@/types";
import { LeadScoreBadge } from "./LeadScoreBadge";
import { timeAgo, formatPhone } from "@/lib/utils";
import { Phone, Mail, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeadCardProps {
  lead: Lead & { _count?: { messages: number; activities: number } };
  onClick?: () => void;
}

export function LeadCard({ lead, onClick }: LeadCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-slate-200 p-3 cursor-pointer hover:border-orange-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <p className="text-sm font-semibold text-slate-900 leading-tight">
            {lead.firstName} {lead.lastName}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">{LEAD_SOURCE_LABELS[lead.source]}</p>
        </div>
        <LeadScoreBadge score={lead.score} />
      </div>

      {lead.serviceNeeded && (
        <p className="text-xs text-slate-600 mb-2 line-clamp-1">{lead.serviceNeeded}</p>
      )}

      <div className="flex items-center gap-3 text-xs text-slate-400">
        {lead.phone && (
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            {formatPhone(lead.phone)}
          </span>
        )}
        {lead.email && !lead.phone && (
          <span className="flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {lead.email.split("@")[0]}
          </span>
        )}
        <span className="flex items-center gap-1 ml-auto">
          <Clock className="w-3 h-3" />
          {timeAgo(lead.createdAt)}
        </span>
      </div>
    </div>
  );
}
