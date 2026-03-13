import { ChatInterface } from "@/components/ai/ChatInterface";
import { Bot } from "lucide-react";

export default function AIAssistantPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
          <Bot className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Assistant</h1>
          <p className="text-sm text-slate-500">Your business intelligence powered by Claude</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <ChatInterface />
      </div>
    </div>
  );
}
