"use client";

import { useState, useEffect } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    twilioPhoneNumber: "",
    leadAutoReplyEnabled: true,
    leadAutoReplySms: true,
    aiPersonality: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings({
          twilioPhoneNumber: data.twilioPhoneNumber || "",
          leadAutoReplyEnabled: data.settings?.leadAutoReplyEnabled ?? true,
          leadAutoReplySms: data.settings?.leadAutoReplySms ?? true,
          aiPersonality: data.settings?.aiPersonality || "",
        });
        setLoading(false);
      });
  }, []);

  async function save() {
    setSaving(true);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
    </div>
  );

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>

      {/* Twilio */}
      <Card>
        <CardHeader>
          <CardTitle>SMS Integration (Twilio)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Your Twilio Phone Number</Label>
            <Input
              placeholder="+15551234567"
              value={settings.twilioPhoneNumber}
              onChange={(e) => setSettings((s) => ({ ...s, twilioPhoneNumber: e.target.value }))}
            />
            <p className="text-xs text-slate-400">
              Configure this number in your Twilio dashboard webhook: <code className="bg-slate-100 px-1 rounded">{"{YOUR_URL}/api/twilio/incoming-sms"}</code>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* AI Auto-Reply */}
      <Card>
        <CardHeader>
          <CardTitle>AI Lead Auto-Reply</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700">Enable AI Auto-Reply</p>
              <p className="text-xs text-slate-400">Automatically reply to new leads</p>
            </div>
            <Switch
              checked={settings.leadAutoReplyEnabled}
              onCheckedChange={(v) => setSettings((s) => ({ ...s, leadAutoReplyEnabled: v }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700">Auto-Reply via SMS</p>
              <p className="text-xs text-slate-400">Send AI replies via SMS to inbound SMS leads</p>
            </div>
            <Switch
              checked={settings.leadAutoReplySms}
              onCheckedChange={(v) => setSettings((s) => ({ ...s, leadAutoReplySms: v }))}
              disabled={!settings.leadAutoReplyEnabled}
            />
          </div>

          <div className="space-y-1.5">
            <Label>AI Personality / Context</Label>
            <Textarea
              placeholder="e.g. We are a family-owned plumbing company serving the Dallas area for 20 years. Always mention our same-day service."
              value={settings.aiPersonality}
              onChange={(e) => setSettings((s) => ({ ...s, aiPersonality: e.target.value }))}
              rows={4}
            />
            <p className="text-xs text-slate-400">This context is injected into every AI reply to make it sound more like your business.</p>
          </div>
        </CardContent>
      </Card>

      <Button onClick={save} disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saved ? "Saved!" : "Save Settings"}
      </Button>
    </div>
  );
}
