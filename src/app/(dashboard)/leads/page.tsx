"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Search, LayoutGrid, List, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LeadKanban } from "@/components/leads/LeadKanban";
import { LeadForm } from "@/components/leads/LeadForm";
import { Lead, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, LeadStatus } from "@/types";
import { timeAgo, formatPhone } from "@/lib/utils";
import { LeadScoreBadge } from "@/components/leads/LeadScoreBadge";
import { useRouter } from "next/navigation";

type ViewMode = "kanban" | "list";

export default function LeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<(Lead & { _count?: { messages: number; activities: number } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("kanban");
  const [showForm, setShowForm] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/leads?${params}`);
    if (res.ok) setLeads(await res.json());
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchLeads, 300);
    return () => clearTimeout(t);
  }, [fetchLeads]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500">{leads.length} total leads</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Add Lead
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <button
          onClick={fetchLeads}
          className="p-2 rounded-md hover:bg-slate-100 text-slate-500"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
        <div className="flex border border-slate-200 rounded-md overflow-hidden">
          <button
            onClick={() => setView("kanban")}
            className={`p-2 ${view === "kanban" ? "bg-orange-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={`p-2 ${view === "list" ? "bg-orange-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {loading && leads.length === 0 ? (
        <div className="text-center py-20 text-slate-400">Loading leads...</div>
      ) : leads.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-slate-400 text-sm">No leads found.</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4" /> Add your first lead
          </Button>
        </div>
      ) : view === "kanban" ? (
        <LeadKanban leads={leads} />
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Contact</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Score</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => router.push(`/leads/${lead.id}`)}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">{lead.firstName} {lead.lastName}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {lead.phone ? formatPhone(lead.phone) : lead.email || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{lead.serviceNeeded || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${LEAD_STATUS_COLORS[lead.status as LeadStatus]}`}>
                      {LEAD_STATUS_LABELS[lead.status as LeadStatus]}
                    </span>
                  </td>
                  <td className="px-4 py-3"><LeadScoreBadge score={lead.score} /></td>
                  <td className="px-4 py-3 text-slate-400">{timeAgo(lead.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <LeadForm open={showForm} onClose={() => setShowForm(false)} onCreated={fetchLeads} />
    </div>
  );
}
