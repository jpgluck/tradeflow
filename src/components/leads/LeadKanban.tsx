"use client";

import { useRouter } from "next/navigation";
import { Lead, LeadStatus, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS } from "@/types";
import { LeadCard } from "./LeadCard";

const COLUMNS: LeadStatus[] = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "WON", "LOST"];

interface LeadKanbanProps {
  leads: (Lead & { _count?: { messages: number; activities: number } })[];
}

export function LeadKanban({ leads }: LeadKanbanProps) {
  const router = useRouter();

  const grouped = COLUMNS.reduce((acc, status) => {
    acc[status] = leads.filter((l) => l.status === status);
    return acc;
  }, {} as Record<LeadStatus, typeof leads>);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((status) => {
        const columnLeads = grouped[status] || [];
        return (
          <div key={status} className="flex-shrink-0 w-64">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${LEAD_STATUS_COLORS[status]}`}>
                  {LEAD_STATUS_LABELS[status]}
                </span>
                <span className="text-xs text-slate-400 font-medium">{columnLeads.length}</span>
              </div>
            </div>

            <div className="space-y-2 min-h-[100px]">
              {columnLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onClick={() => router.push(`/leads/${lead.id}`)}
                />
              ))}
              {columnLeads.length === 0 && (
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center">
                  <p className="text-xs text-slate-300">No leads</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
