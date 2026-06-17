import React from "react";
import { NavLink } from "react-router-dom";

const navClass = ({ isActive }) =>
  [
    "block w-full px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300",
    isActive
      ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_4px_12px_rgba(99,102,241,0.08)] scale-[1.02]"
      : "text-foreground/60 hover:text-foreground hover:bg-content2/50",
  ].join(" ");

export default function Sidebar({ isOpen, onClose }) {
  return (
    <aside className={[
      "fixed inset-y-0 left-0 z-50 lg:static lg:translate-x-0 transition-transform duration-300 ease-in-out",
      "w-68 shrink-0 border-r border-divider bg-content1 p-6 flex flex-col h-full shadow-sm",
      isOpen ? "translate-x-0" : "-translate-x-full"
    ].join(" ")}>
      <div className="flex items-center justify-between mb-12 px-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="text-white font-black text-xl">G</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tighter text-foreground uppercase">Gulf Alpha</span>
            <span className="text-[10px] font-bold text-foreground/45 tracking-[0.2em] uppercase -mt-1">Management Console</span>
          </div>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          className="lg:hidden p-2 text-foreground/40 hover:text-foreground"
        >
          ✕
        </button>
      </div>

      <div className="space-y-10 overflow-y-auto no-scrollbar pb-10">
        <section className="space-y-1">
          <p className="px-4 text-[10px] font-black uppercase tracking-[0.25em] text-foreground/40 mb-4">Analytics & Core</p>
          <NavLink to="/" end className={navClass}>Dashboard</NavLink>
          <NavLink to="/banners" className={navClass}>Banners</NavLink>
        </section>

        <section className="space-y-1">
          <p className="px-4 text-[10px] font-black uppercase tracking-[0.25em] text-foreground/40 mb-4">Content Strategy</p>
          <NavLink to="/projects" className={navClass}>Projects</NavLink>
          <NavLink to="/services" className={navClass}>Services</NavLink>
          <NavLink to="/blog" className={navClass}>Blog</NavLink>
        </section>

        <section className="space-y-1">
          <p className="px-4 text-[10px] font-black uppercase tracking-[0.25em] text-foreground/40 mb-4">Operations</p>
          <NavLink to="/leads" className={navClass}>Leads</NavLink>
          <NavLink to="/careers/jobs" className={navClass}>Careers Jobs</NavLink>
          <NavLink to="/careers/applications" className={navClass}>Applications</NavLink>
        </section>

        <section className="space-y-1">
          <p className="px-4 text-[10px] font-black uppercase tracking-[0.25em] text-foreground/40 mb-4">Infrastructure</p>
          <NavLink to="/users" className={navClass}>User Management</NavLink>
          <NavLink to="/seo" className={navClass}>SEO Config</NavLink>
        </section>
      </div>

      <div className="mt-auto">
        <div className="p-4 rounded-2xl bg-content2/40 border border-divider">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-[10px] font-bold text-foreground/50 uppercase tracking-widest">Live Node</p>
          </div>
          <p className="text-[11px] font-bold text-foreground">Production Environment</p>
        </div>
      </div>
    </aside>
  );
}
