"use client";

import { signOut } from "next-auth/react";
import { Session } from "next-auth";
import { Bell, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopNavProps {
  session: Session | null;
}

export function TopNav({ session }: TopNavProps) {
  const user = session?.user as any;

  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center px-4 md:px-6 gap-4">
      {/* Mobile menu placeholder */}
      <button className="md:hidden p-1.5 rounded-md hover:bg-slate-100">
        <Menu className="w-5 h-5 text-slate-600" />
      </button>

      {/* Business name */}
      <div className="flex-1">
        <span className="text-sm font-semibold text-slate-800">{user?.businessName || "TradeFlow"}</span>
        <span className="ml-2 text-xs text-slate-400">{user?.businessIndustry?.replace(/_/g, " ")}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button className="p-1.5 rounded-md hover:bg-slate-100">
          <Bell className="w-5 h-5 text-slate-500" />
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-xs font-semibold text-orange-600">
            {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
          </div>
          <span className="text-sm text-slate-700 hidden sm:block">{user?.name || user?.email}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Sign out"
          >
            <LogOut className="w-4 h-4 text-slate-500" />
          </Button>
        </div>
      </div>
    </header>
  );
}
