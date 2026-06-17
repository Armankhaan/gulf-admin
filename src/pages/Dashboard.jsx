import React from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats } from "../api/dashboard";
import { Link } from "react-router-dom";
import { Button, Card, CardBody, Spinner } from "@heroui/react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const q = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardStats,
  });

  const stats = [
    { label: "Portfolio Projects", count: q.data?.projectsCount, link: "/projects", icon: "📁" },
    { label: "Commercial Leads", count: q.data?.leadsCount, link: "/leads", icon: "🤝" },
    { label: "Job Applications", count: q.data?.applicationsCount, link: "/careers/applications", icon: "📄" },
    { label: "Talent Openings", count: q.data?.jobsCount, link: "/careers/jobs", icon: "💼" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-10"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground uppercase">Insight Terminal</h2>
          <p className="text-[10px] md:text-xs font-bold text-foreground/60 mt-1 uppercase tracking-[0.2em]">Operational Overview • Gulf Alpha Systems</p>
        </div>
        <Button
          variant="flat"
          size="sm"
          onPress={() => q.refetch()}
          className="bg-content2/50 border border-divider font-black uppercase tracking-widest text-[10px] text-foreground w-fit"
        >
          Refresh Node
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, idx) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Link to={s.link}>
              <Card
                isPressable
                className="w-full bg-content1/50 border-divider hover:border-primary/50 transition-all duration-300"
                shadow="sm"
              >
                <CardBody className="p-7">
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] uppercase tracking-[0.22em] font-black text-foreground/50">{s.label}</p>
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-4xl font-black text-foreground">
                        {q.isLoading ? <Spinner size="sm" color="primary" /> : s.count ?? 0}
                      </h3>
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter opacity-80 decoration-2 underline underline-offset-4">+ ONLINE</span>
                    </div>
                  </div>

                  <div className="mt-8 h-1.5 w-full bg-divider/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-2/3 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.4)]" />
                  </div>
                </CardBody>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 mb-8 border-b border-divider pb-4">Command Center</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button as={Link} to="/projects/new" color="primary" className="font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-primary/20 h-11">
                + New Project
              </Button>
              <Button as={Link} to="/blog/new" variant="bordered" className="border-divider font-black text-foreground uppercase text-[10px] tracking-[0.2em] h-11">
                + New Article
              </Button>
              <Button as={Link} to="/careers/jobs" variant="flat" className="bg-content2 font-black text-foreground uppercase text-[10px] tracking-[0.2em] h-11">
                Jobs Desk
              </Button>
              <Button as={Link} to="/banners" variant="flat" className="bg-content2 font-black text-foreground uppercase text-[10px] tracking-[0.2em] h-11">
                Banners
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-transparent border-divider shadow-sm">
          <CardBody className="flex flex-col justify-center items-center text-center p-10">
            <div className="text-foreground/70 text-xs font-bold leading-relaxed italic uppercase tracking-wider">
              "System integrity is the foundation of digital excellence."
            </div>
            <div className="h-[2px] w-8 bg-primary my-8 opacity-40 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
            <p className="text-[9px] text-foreground/40 uppercase tracking-[0.6em] font-black">Admin Core Engine v1.4.2</p>
          </CardBody>
        </Card>
      </div>
    </motion.div>
  );
}
