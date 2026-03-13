"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Phone, Mail, MapPin, Loader2, Send,
  Sparkles, MessageSquare, Clock, CheckCircle2, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Lead, LeadStatus, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, LEAD_SOURCE_LABELS } from "@/types";
import { LeadScoreBadge } from "@/components/leads/LeadScoreBadge";
import { formatPhone, timeAgo, formatCurrency } from "@/lib/utils";

const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "PROPOSAL_SENT", label: "Proposal Sent" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
  { value: "UNRESPONSIVE", label: "Unresponsive" },
];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);

  // AI Reply state
  const [aiReply, setAiReply] = useState("");
  const [generatingReply, setGeneratingReply] = useState(false);
  const [sendingSms, setSendingSms] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");

  async function fetchLead() {
    const res = await fetch(`/api/leads/${id}`);
    if (res.ok) setLead(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchLead(); }, [id]);

  async function updateStatus(status: LeadStatus) {
    setStatusLoading(true);
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await fetchLead();
    setStatusLoading(false);
  }

  async function generateReply() {
    setGeneratingReply(true);
    const res = await fetch(`/api/leads/${id}/reply`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setAiReply(data.reply);
      setSmsMessage(data.reply);
    }
    setGeneratingReply(false);
  }

  async function sendSms() {
    if (!smsMessage.trim()) return;
    setSendingSms(true);
    await fetch(`/api/leads/${id}/send-sms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: smsMessage }),
    });
    setSmsMessage("");
    setAiReply("");
    await fetchLead();
    setSendingSms(false);
  }

  async function deleteLead() {
    if (!confirm("Delete this lead? This cannot be undone.")) return;
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    router.push("/leads");
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
    </div>
  );

  if (!lead) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Lead not found.</p>
      <Button variant="outline" className="mt-4" onClick={() => router.push("/leads")}>
        Back to Leads
      </Button>
    </div>
  );

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/leads")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{lead.firstName} {lead.lastName}</h1>
            <LeadScoreBadge score={lead.score} />
          </div>
          <p className="text-sm text-slate-400">
            {LEAD_SOURCE_LABELS[lead.source]} · Added {timeAgo(lead.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Status selector */}
          <Select value={lead.status} onValueChange={(v) => updateStatus(v as LeadStatus)} disabled={statusLoading}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={deleteLead} className="text-red-500 hover:text-red-600">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Details */}
        <div className="lg:col-span-1 space-y-4">
          {/* Contact info */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-700">Contact</h3>
            {lead.phone && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="w-4 h-4 text-slate-400" />
                {formatPhone(lead.phone)}
              </div>
            )}
            {lead.email && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Mail className="w-4 h-4 text-slate-400" />
                {lead.email}
              </div>
            )}
            {!lead.phone && !lead.email && (
              <p className="text-xs text-slate-400">No contact info</p>
            )}
          </div>

          {/* Lead details */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-700">Details</h3>
            {lead.serviceNeeded && (
              <div>
                <p className="text-xs text-slate-400">Service Needed</p>
                <p className="text-sm text-slate-700">{lead.serviceNeeded}</p>
              </div>
            )}
            {lead.estimatedValue && (
              <div>
                <p className="text-xs text-slate-400">Estimated Value</p>
                <p className="text-sm font-semibold text-green-600">{formatCurrency(lead.estimatedValue)}</p>
              </div>
            )}
            {lead.notes && (
              <div>
                <p className="text-xs text-slate-400">Notes</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{lead.notes}</p>
              </div>
            )}
          </div>

          {/* Status badge */}
          <div className={`px-3 py-2 rounded-lg text-center text-sm font-semibold ${LEAD_STATUS_COLORS[lead.status as LeadStatus]}`}>
            {LEAD_STATUS_LABELS[lead.status as LeadStatus]}
          </div>
        </div>

        {/* Right: Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="messages">
            <TabsList>
              <TabsTrigger value="messages">
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                Messages ({lead.messages?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="activity">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                Activity ({lead.activities?.length || 0})
              </TabsTrigger>
            </TabsList>

            {/* Messages tab */}
            <TabsContent value="messages" className="mt-4 space-y-4">
              {/* Message thread */}
              <div className="bg-slate-50 rounded-lg p-4 space-y-3 max-h-64 overflow-y-auto">
                {!lead.messages?.length ? (
                  <p className="text-xs text-slate-400 text-center py-4">No messages yet</p>
                ) : (
                  lead.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.direction === "OUTBOUND" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                          msg.direction === "OUTBOUND"
                            ? "bg-orange-500 text-white"
                            : "bg-white border border-slate-200 text-slate-700"
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${msg.direction === "OUTBOUND" ? "text-orange-100" : "text-slate-400"}`}>
                          {msg.channel} · {timeAgo(msg.sentAt)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* AI Reply generator */}
              {lead.phone && (
                <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-700">Send SMS</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={generateReply}
                      disabled={generatingReply}
                    >
                      {generatingReply ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      AI Draft
                    </Button>
                  </div>
                  <Textarea
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    placeholder="Type a message or click AI Draft..."
                    rows={3}
                    className="text-sm"
                  />
                  {smsMessage && (
                    <p className="text-xs text-slate-400">{smsMessage.length}/160 chars</p>
                  )}
                  <Button
                    onClick={sendSms}
                    disabled={!smsMessage.trim() || sendingSms}
                    className="w-full"
                  >
                    {sendingSms ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Send SMS
                  </Button>
                </div>
              )}

              {!lead.phone && (
                <p className="text-sm text-slate-400 text-center py-4">Add a phone number to send SMS messages</p>
              )}
            </TabsContent>

            {/* Activity tab */}
            <TabsContent value="activity" className="mt-4">
              <div className="space-y-2">
                {!lead.activities?.length ? (
                  <p className="text-xs text-slate-400 text-center py-8">No activity yet</p>
                ) : (
                  lead.activities.map((activity) => (
                    <div key={activity.id} className="flex gap-3 text-sm">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-700">{activity.description}</p>
                        <p className="text-xs text-slate-400">{timeAgo(activity.createdAt)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
