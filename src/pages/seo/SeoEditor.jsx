import { Button, Card, CardBody, Input, Select, SelectItem, Textarea } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { getSeo, upsertSeo } from "../../api/seo";

const ENTITY_TYPES = [
  { label: "Generic Page", value: "PAGE" },
  { label: "Core Service", value: "SERVICE" },
  { label: "Featured Project", value: "PROJECT" },
  { label: "Blog Article", value: "BLOG" },
];

export default function SeoEditor() {
  const [entityType, setEntityType] = useState("PAGE");
  const [entityKey, setEntityKey] = useState("home");

  const [form, setForm] = useState({
    metaTitle: "",
    metaDesc: "",
    canonicalUrl: "",
    ogImageUrl: "",
    robots: "",
  });

  const [msg, setMsg] = useState("");

  function set(name, value) {
    setForm((p) => ({ ...p, [name]: value }));
  }

  const mLoad = useMutation({
    mutationFn: () => getSeo(entityType, entityKey),
    onSuccess: (data) => {
      setMsg("Snapshot synced.");
      setForm({
        metaTitle: data?.metaTitle || "",
        metaDesc: data?.metaDesc || "",
        canonicalUrl: data?.canonicalUrl || "",
        ogImageUrl: data?.ogImageUrl || "",
        robots: data?.robots || "",
      });
    },
    onError: () => setMsg("Initial record not found. Ready for upsert."),
  });

  const mSave = useMutation({
    mutationFn: () =>
      upsertSeo({
        entityType,
        entityKey,
        metaTitle: form.metaTitle || null,
        metaDesc: form.metaDesc || null,
        canonicalUrl: form.canonicalUrl || null,
        ogImageUrl: form.ogImageUrl || null,
        robots: form.robots || null,
      }),
    onSuccess: () => setMsg("Metadata persistent."),
    onError: (e) => setMsg(e?.response?.data?.message || "Operation failed"),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Search Optimization</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Fine-tune global SEO parameters for individual site entities.</p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="flat"
            className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-10 px-6 border border-divider"
            onPress={() => { setMsg(""); mLoad.mutate(); }}
            isLoading={mLoad.isPending}
          >
            Fetch Snapshot
          </Button>
          <Button
            color="primary"
            className="font-black uppercase tracking-widest text-[10px] h-10 px-10 shadow-lg shadow-primary/20"
            onPress={() => { setMsg(""); mSave.mutate(); }}
            isLoading={mSave.isPending}
          >
            Publish Metadata
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Record Scope</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Domain Type"
                variant="flat"
                selectedKeys={[entityType]}
                onSelectionChange={(keys) => setEntityType(Array.from(keys)[0])}
                classNames={{
                  trigger: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              >
                {ENTITY_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </Select>
              <Input
                label="Reference Key"
                variant="flat"
                placeholder="e.g. home, bridge-project, etc."
                value={entityKey}
                onValueChange={setEntityKey}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />
            </div>

            <hr className="border-white/5" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4 mt-4">Technical Parameters</h3>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Meta Title"
                  placeholder="Optimized headline"
                  variant="flat"
                  value={form.metaTitle}
                  onValueChange={(val) => set("metaTitle", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Input
                  label="Canonical URL"
                  placeholder="https://..."
                  variant="flat"
                  value={form.canonicalUrl}
                  onValueChange={(val) => set("canonicalUrl", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
              </div>

              <Textarea
                label="Meta Description"
                placeholder="High-conversion summary for SERP..."
                variant="flat"
                minRows={3}
                value={form.metaDesc}
                onValueChange={(val) => set("metaDesc", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors py-4",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Social Graph (OG) Image"
                  placeholder="/storage/media.jpg"
                  variant="flat"
                  value={form.ogImageUrl}
                  onValueChange={(val) => set("ogImageUrl", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Input
                  label="Indexing Policy (Robots)"
                  placeholder="index, follow"
                  variant="flat"
                  value={form.robots}
                  onValueChange={(val) => set("robots", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
              </div>
            </div>

            {msg && (
              <p className={`text-[10px] font-black uppercase tracking-[0.2em] p-4 rounded-2xl border flex items-center gap-3 mt-4 ${msg.includes("sync") || msg.includes("synced") || msg.includes("persistent") ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" : "bg-content2/50 border-divider text-foreground/40"}`}>
                <span className="text-sm">⚙️</span> {msg}
              </p>
            )}
          </CardBody>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-content1 border-divider shadow-sm">
            <CardBody className="p-8 space-y-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">SERP Intelligence</h3>
              <div className="p-6 bg-white rounded-2xl border border-divider shadow-inner">
                <p className="text-[#1a0dab] text-xl font-medium truncate hover:underline cursor-pointer">{form.metaTitle || "Default Site Title"}</p>
                <p className="text-[#006621] text-sm mt-1 truncate font-mono">https://gulfalolaya.com/{entityKey}</p>
                <p className="text-[#4d5156] text-sm mt-2 line-clamp-2 leading-relaxed">
                  {form.metaDesc || "Snippet preview text will appear here. This simulates how search engines display your content results."}
                </p>
              </div>
              <p className="text-[10px] text-foreground/30 italic uppercase font-bold tracking-widest text-center">Visual representation of SEO impact.</p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
