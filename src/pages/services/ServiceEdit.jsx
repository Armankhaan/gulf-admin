import { Button, Card, CardBody, Input, Textarea, Spinner } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createService, getService, updateService } from "../../api/services";
import { getImageUrl } from "../../api/http";

export default function ServiceEdit({ mode }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { id } = useParams();
  const isEdit = mode === "edit";
  const serviceId = isEdit ? Number(id) : null;

  const q = useQuery({
    queryKey: ["service", serviceId],
    enabled: isEdit && !!serviceId,
    queryFn: () => getService(serviceId),
  });

  const [form, setForm] = useState({
    key: "",
    name: "",
    icon: "",
    shortDesc: "",
    capabilityHtml: "",
    bannerFile: null,
  });

  useEffect(() => {
    if (q.data) {
      setForm({
        key: q.data.key || "",
        name: q.data.name || "",
        icon: q.data.icon || "",
        shortDesc: q.data.shortDesc || "",
        capabilityHtml: q.data.capabilityHtml || "",
        bannerFile: null,
      });
    }
  }, [q.data]);

  function set(name, value) {
    setForm((p) => ({ ...p, [name]: value }));
  }

  const mCreate = useMutation({
    mutationFn: () => createService(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["services"] });
      nav("/services", { replace: true });
    },
  });

  const mUpdate = useMutation({
    mutationFn: () =>
      updateService(serviceId, {
        key: form.key,
        name: form.name,
        icon: form.icon || null,
        shortDesc: form.shortDesc || null,
        capabilityHtml: form.capabilityHtml || null,
        bannerFile: form.bannerFile || null,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["services"] });
      await qc.invalidateQueries({ queryKey: ["service", serviceId] });
    },
  });

  const existingBanner =
    q.data?.bannerImageUrl || q.data?.bannerUrl || q.data?.banner || q.data?.imageUrl || null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">
            {isEdit ? `Core Capability: ${form.name}` : "Architect New Service"}
          </h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Define service semantics and visual branding.</p>
        </div>

        <Button
          as={Link}
          to="/services"
          variant="flat"
          className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-10 px-6 border border-divider"
        >
          Return to Hub
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Domain Configuration</h3>

            <div className="space-y-6">
              <Input
                label="System Key (Permalink)"
                placeholder="e.g. project-development"
                variant="flat"
                value={form.key}
                onValueChange={(val) => set("key", val)}
                disabled={isEdit}
                description={isEdit ? "Immutable system identifier" : "Used for URL routing and lookup"}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Display Name"
                  placeholder="Service name"
                  variant="flat"
                  value={form.name}
                  onValueChange={(val) => set("name", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Input
                  label="Icon ID"
                  placeholder="e.g. layout-grid"
                  variant="flat"
                  value={form.icon}
                  onValueChange={(val) => set("icon", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
              </div>

              <Textarea
                label="Summary"
                placeholder="Hook text for landing pages..."
                variant="flat"
                minRows={2}
                value={form.shortDesc}
                onValueChange={(val) => set("shortDesc", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <Textarea
                label="Capability Matrix (HTML/Rich Text)"
                placeholder="Detailed capabilities..."
                variant="flat"
                className="font-mono text-xs"
                minRows={5}
                value={form.capabilityHtml}
                onValueChange={(val) => set("capabilityHtml", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors font-mono",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <div className="space-y-3">
                <label className="text-[10px] uppercase font-black tracking-widest text-foreground/40">
                  Branding Asset (Banner)
                </label>
                <div className="p-4 rounded-xl border border-divider bg-content2/30">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => set("bannerFile", e.target.files?.[0] || null)}
                    className="text-[10px] font-black uppercase tracking-widest text-foreground/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                color="primary"
                onPress={() => (isEdit ? mUpdate.mutate() : mCreate.mutate())}
                isLoading={mUpdate.isPending || mCreate.isPending}
                disabled={!form.key || !form.name}
                className="font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 px-10 h-11"
              >
                {isEdit ? "Publish Updates" : "Initialize Service"}
              </Button>

              {isEdit && (
                <Button
                  variant="flat"
                  onPress={() => q.refetch()}
                  className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-11 px-6 border border-divider"
                >
                  Sync State
                </Button>
              )}
            </div>
          </CardBody>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-content1 border-divider shadow-sm">
            <CardBody className="p-8 space-y-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Public Forecast</h3>

              <div className="space-y-6">
                <div className="p-5 rounded-2xl border border-divider bg-content2/20">
                  <p className="text-[10px] uppercase text-foreground/40 font-black tracking-widest mb-2">Identity</p>
                  <p className="text-xs font-mono font-bold text-primary">{form.key || "..."}</p>
                </div>

                <div className="p-5 rounded-2xl border border-divider bg-content2/20">
                  <p className="text-[10px] uppercase text-foreground/40 font-black tracking-widest mb-2">Headline</p>
                  <p className="text-xl font-black text-foreground uppercase tracking-tight">{form.name || "..."}</p>
                  <p className="text-xs text-foreground/70 mt-3 leading-relaxed font-medium">{form.shortDesc || "No summary provided."}</p>
                </div>

                {existingBanner && (
                  <div className="p-5 rounded-2xl border border-divider bg-content2/20">
                    <p className="text-[10px] uppercase text-foreground/40 font-black tracking-widest mb-4">Cover Media</p>
                    <img src={getImageUrl(existingBanner)} alt="banner" className="w-full rounded-xl border border-divider shadow-2xl" />
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {isEdit && q.isError && (
        <p className="text-xs text-red-300 bg-red-400/10 p-3 rounded-xl border border-red-400/20">
          Source data mismatch. Verify service existence in the backend.
        </p>
      )}
    </div>
  );
}
