import { Button, User } from "@heroui/react";
import React from "react";
import { useAuth } from "../auth/AuthContext";

export default function Topbar({ onMenuPress }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 px-4 md:px-8 border-b border-divider flex items-center justify-between bg-background/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Mobile Menu Toggle */}
        <button
          onClick={onMenuPress}
          className="lg:hidden p-2 -ml-2 text-foreground/60 hover:text-foreground"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 max-md:hidden">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600">Services Operational</span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <User
          name={user?.email?.split("@")[0] || "Administrator"}
          description={user?.role?.replace("_", " ") || "Member"}
          avatarProps={{
            src: `https://ui-avatars.com/api/?name=${user?.email}&background=6366f1&color=fff`,
            className: "w-8 h-8 border-2 border-primary/20"
          }}
          classNames={{
            name: "text-xs font-black text-foreground capitalize",
            description: "text-[9px] font-extrabold text-foreground/50 uppercase tracking-widest"
          }}
        />

        <div className="h-4 w-px bg-divider" />

        <Button
          size="sm"
          variant="light"
          className="text-foreground/60 hover:text-foreground font-black text-[10px] uppercase tracking-widest"
          onPress={logout}
        >
          Sign Out
        </Button>
      </div>
    </header>
  );
}
