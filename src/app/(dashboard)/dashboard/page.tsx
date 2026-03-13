import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Users, TrendingUp, CheckCircle, Clock, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChatInterface } from "@/components/ai/ChatInterface";

export default async function DashboardPage() {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalLeads, newToday, wonLeads, openLeads, recentLeads] = await Promise.all([
    prisma.lead.count({ where: { businessId } }),
    prisma.lead.count({ where: { businessId, createdAt: { gte: today } } }),
    prisma.lead.count({ where: { businessId, status: "WON" } }),
    prisma.lead.count({ where: { businessId, status: { notIn: ["WON", "LOST"] } } }),
    prisma.lead.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, firstName: true, lastName: true, status: true, source: true, score: true, createdAt: true },
    }),
  ]);

  const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

  const kpis = [
    { label: "Total Leads", value: totalLeads, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "New Today", value: newToday, icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Open Leads", value: openLeads, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Won Leads", value: `${wonLeads} (${conversionRate}%)`, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back — here&apos;s your business at a glance.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-4 h-4 text-orange-500" />
              Recent Leads
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {recentLeads.length === 0 ? (
              <p className="text-sm text-slate-400 px-6 pb-6">No leads yet. Add your first lead!</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentLeads.map((lead) => (
                  <a
                    key={lead.id}
                    href={`/leads/${lead.id}`}
                    className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{lead.firstName} {lead.lastName}</p>
                      <p className="text-xs text-slate-400">{lead.source} · {new Date(lead.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                        {lead.score}pt
                      </span>
                      <span className="text-xs text-slate-500">{lead.status}</span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Assistant */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-orange-500" />
              AI Assistant
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 px-4 pb-4">
            <ChatInterface compact />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
